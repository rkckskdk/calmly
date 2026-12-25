/**
 * Time (Calmly) — Google Apps Script 서버
 * 마누스 server.js/db.js를 Apps Script로 옮긴 버전입니다.
 * - 화면(GitHub Pages)은 doPost로 API를 호출합니다.
 * - 3분마다 gapWatch()가 미기록 알림·45분 수업 자동 60분·오전 10시 계획 저장을 처리합니다.
 * - 알림은 ntfy(https://ntfy.sh)로 보냅니다.
 *
 * 처음 설치: 함수 목록에서 setup을 실행한 뒤 실행 로그의 연결 링크를 사용하세요.
 */

var TIME_ZONE = 'Asia/Seoul';
var SCHEDULE_CALENDAR_NAME = '강찬웅';
var SITE_URL = 'https://rkckskdk.github.io/calmly/';
var NTFY_SERVER = 'https://ntfy.sh';
var CONNECTION_ID = 1;
var WRITE_SCOPE = 'https://www.googleapis.com/auth/calendar.events';
var SELECTABLE_COLOR_IDS = ['default', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'];
var FALLBACK_COLORS = { default: '#c2e7ff', '6': '#ffb878', '7': '#46d6db', '8': '#e1e1e1' };
var KST_OFFSET_MS = 9 * 60 * 60 * 1000;

/* ───────────────────────── 날짜 도우미 (KST 고정 +09:00) ───────────────────────── */

function pad2(value) { return String(value).padStart(2, '0'); }

function kstParts(value) {
  var date = value instanceof Date ? value : new Date(value === undefined ? Date.now() : value);
  var shifted = new Date(date.getTime() + KST_OFFSET_MS);
  return {
    year: String(shifted.getUTCFullYear()),
    month: pad2(shifted.getUTCMonth() + 1),
    day: pad2(shifted.getUTCDate()),
    hour: pad2(shifted.getUTCHours()),
    minute: pad2(shifted.getUTCMinutes()),
    second: pad2(shifted.getUTCSeconds())
  };
}

function kstDate(value) {
  var parts = kstParts(value === undefined ? new Date() : value);
  return parts.year + '-' + parts.month + '-' + parts.day;
}

function kstDateTime(value) {
  var parts = kstParts(value);
  return parts.year + '-' + parts.month + '-' + parts.day + 'T' + parts.hour + ':' + parts.minute + ':' + parts.second + '+09:00';
}

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return false;
  return kstDate(new Date(value + 'T00:00:00+09:00')) === value;
}

function isValidTime(value) { return /^([01]\d|2[0-3]):[0-5]\d$/.test(value || ''); }
function dateTimeAt(date, time) { return date + 'T' + time + ':00+09:00'; }
function nextDate(date) { return kstDate(new Date(new Date(date + 'T00:00:00+09:00').getTime() + 24 * 60 * 60 * 1000)); }
function addMinutes(dateTime, minutes) { return kstDateTime(new Date(new Date(dateTime).getTime() + minutes * 60 * 1000)); }
function minutesFromDateStart(date, dateTime) {
  return Math.round((new Date(dateTime).getTime() - new Date(date + 'T00:00:00+09:00').getTime()) / 60000);
}
function minutesToTime(minutes) {
  var safeValue = Math.max(0, Math.min(24 * 60, Math.round(minutes)));
  return pad2(Math.floor(safeValue / 60)) + ':' + pad2(safeValue % 60);
}
function lastItem(list) { return list.length ? list[list.length - 1] : undefined; }

/* ───────────────────────── 저장소 (스크립트 속성, 압축·분할) ───────────────────────── */

var storeCache = {};

function props() { return PropertiesService.getScriptProperties(); }

function encodeStored(value) {
  var json = JSON.stringify(value);
  var blob = Utilities.newBlob(json, 'application/json');
  return Utilities.base64Encode(Utilities.gzip(blob).getBytes());
}

function decodeStored(text) {
  var bytes = Utilities.base64Decode(text);
  var blob = Utilities.ungzip(Utilities.newBlob(bytes, 'application/x-gzip'));
  return JSON.parse(blob.getDataAsString('UTF-8'));
}

function readStored(key, fallback) {
  var head = props().getProperty(key);
  if (head === null || head === undefined) return fallback;
  try {
    var match = /^Z(\d+)$/.exec(head);
    if (match) {
      var text = '';
      for (var index = 0; index < Number(match[1]); index += 1) text += props().getProperty(key + '#' + index) || '';
      return decodeStored(text);
    }
    return JSON.parse(head);
  } catch (error) {
    console.error('저장값을 읽지 못했습니다: ' + key + ' ' + error.message);
    return fallback;
  }
}

function writeStored(key, value) {
  var store = props();
  var previous = store.getProperty(key);
  var previousMatch = previous ? /^Z(\d+)$/.exec(previous) : null;
  var previousCount = previousMatch ? Number(previousMatch[1]) : 0;
  var plain = JSON.stringify(value);
  var values = {};
  var count = 0;
  if (plain.length <= 2500 && !/^Z\d+$/.test(plain)) {
    values[key] = plain;
  } else {
    var encoded = encodeStored(value);
    var size = 8000;
    count = Math.ceil(encoded.length / size) || 1;
    for (var index = 0; index < count; index += 1) values[key + '#' + index] = encoded.slice(index * size, (index + 1) * size);
    values[key] = 'Z' + count;
  }
  store.setProperties(values, false);
  for (var stale = count; stale < previousCount; stale += 1) store.deleteProperty(key + '#' + stale);
  storeCache[key] = value;
}

function deleteStored(key) {
  var store = props();
  var head = store.getProperty(key);
  var match = head ? /^Z(\d+)$/.exec(head) : null;
  if (match) for (var index = 0; index < Number(match[1]); index += 1) store.deleteProperty(key + '#' + index);
  store.deleteProperty(key);
  delete storeCache[key];
}

function getStored(key, fallback) {
  if (Object.prototype.hasOwnProperty.call(storeCache, key)) return storeCache[key];
  var value = readStored(key, fallback);
  storeCache[key] = value;
  return value;
}

function withLock(work) {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    return work();
  } finally {
    lock.releaseLock();
  }
}

/** 잠금 안에서 최신 값을 읽고 바꿉니다. */
function mutateStored(key, fallback, change) {
  return withLock(function () {
    delete storeCache[key];
    var current = readStored(key, fallback);
    var result = change(current);
    var next = result === undefined ? current : result;
    writeStored(key, next);
    return next;
  });
}

function config() {
  return getStored('cfg', {});
}

function updateConfig(patch) {
  return mutateStored('cfg', {}, function (current) {
    var next = Object.assign({}, current, patch);
    return next;
  });
}

/* ───────────────────────── Google API 호출 ───────────────────────── */

function queryString(params) {
  return Object.keys(params)
    .filter(function (key) { return params[key] !== undefined && params[key] !== null && params[key] !== ''; })
    .map(function (key) { return encodeURIComponent(key) + '=' + encodeURIComponent(params[key]); })
    .join('&');
}

function accessToken() { return ScriptApp.getOAuthToken(); }

function fetchJson(url, options) {
  options = options || {};
  var request = {
    method: (options.method || 'GET').toLowerCase(),
    headers: options.headers || {},
    muteHttpExceptions: true
  };
  if (options.body !== undefined && options.body !== null) {
    request.payload = options.body;
    request.contentType = options.contentType || 'application/json';
  }
  var response = UrlFetchApp.fetch(url, request);
  var status = response.getResponseCode();
  if (status === 204) return null;
  var text = response.getContentText('UTF-8');
  var body = {};
  try { body = text ? JSON.parse(text) : {}; } catch (error) { body = {}; }
  if (status < 200 || status >= 300) {
    var failure = new Error((body.error && body.error.message) || body.error_description || 'Google Calendar request failed.');
    failure.status = status;
    if (status === 401) {
      failure.message = 'Google 인증을 갱신해야 합니다. 잠시 후 다시 시도해 주세요.';
      failure.status = 503;
    }
    throw failure;
  }
  return body;
}

function calendarUrl(calendarId, suffix) {
  return 'https://www.googleapis.com/calendar/v3/calendars/' + encodeURIComponent(calendarId) + (suffix || '');
}

function authHeaders() { return { Authorization: 'Bearer ' + accessToken() }; }

function googleRequest(url, method, body, etag) {
  if ((method === 'PATCH' || method === 'DELETE') && !etag) {
    var error = new Error('일정의 최신 상태를 확인할 수 없습니다. 새로고침 후 다시 시도해 주세요.');
    error.status = 409;
    throw error;
  }
  var headers = authHeaders();
  if (etag) headers['If-Match'] = etag;
  return fetchJson(url, { method: method, headers: headers, body: body ? JSON.stringify(body) : undefined });
}

function calendarError(message, status) {
  var error = new Error(message);
  error.status = status || 400;
  return error;
}

/* ───────────────────────── 연결(캘린더 선택) ───────────────────────── */

function calendarDisplayName(calendar) {
  var name = String((calendar && (calendar.summaryOverride || calendar.summary)) || '제목 없는 캘린더').trim().slice(0, 255);
  return name || '제목 없는 캘린더';
}

function listWritableScheduleCalendars() {
  var calendars = [];
  var pageToken = null;
  do {
    var url = 'https://www.googleapis.com/calendar/v3/users/me/calendarList?' + queryString({ minAccessRole: 'writer', maxResults: '250', pageToken: pageToken });
    var list = fetchJson(url, { headers: authHeaders() });
    (list.items || []).forEach(function (calendar) { if (calendar && calendar.id && !calendar.deleted) calendars.push(calendar); });
    pageToken = list.nextPageToken || null;
  } while (pageToken && calendars.length < 1000);
  return calendars.sort(function (left, right) {
    return Number(Boolean(right.primary)) - Number(Boolean(left.primary)) || calendarDisplayName(left).localeCompare(calendarDisplayName(right), 'ko');
  });
}

function selectScheduleCalendar(preferredCalendarId, preferredCalendarName) {
  var calendars = listWritableScheduleCalendars();
  var matched = null;
  if (preferredCalendarId) matched = calendars.filter(function (c) { return c.id === preferredCalendarId; })[0];
  if (!matched && preferredCalendarName) matched = calendars.filter(function (c) { return c.summary === preferredCalendarName || c.summaryOverride === preferredCalendarName; })[0];
  if (!matched) matched = calendars.filter(function (c) { return c.primary; })[0] || calendars.filter(function (c) { return c.accessRole === 'owner'; })[0] || calendars[0] || null;
  return matched;
}

/** 연결 정보. 처음 부를 때 '강찬웅' 캘린더(없으면 기본 캘린더)를 고릅니다. */
function getConnection() {
  var cfg = config();
  if (!cfg.calendarId) {
    var calendar = selectScheduleCalendar(null, SCHEDULE_CALENDAR_NAME);
    if (!calendar) throw calendarError('쓸 수 있는 Google Calendar를 찾지 못했습니다.', 409);
    cfg = updateConfig({ calendarId: calendar.id, calendarName: calendarDisplayName(calendar) });
  }
  return {
    connection_id: CONNECTION_ID,
    calendar_id: cfg.calendarId,
    calendar_name: cfg.calendarName,
    granted_scope: WRITE_SCOPE
  };
}

function hasWriteScope(scope) { return String(scope || '').split(/\s+/).indexOf(WRITE_SCOPE) >= 0; }

/* ───────────────────────── 이동(출발지·도착지) ───────────────────────── */

function normalizedTitle(title) { return String(title || '').replace(/[\u0000-\u001F\u007F]/g, '').trim(); }

function normalizeTravelLocation(value) {
  return String(value || '').replace(/[\u0000-\u001F\u007F]/g, '').replace(/\s+/g, ' ').trim();
}

function isValidTravelLocation(value) {
  return typeof value === 'string' && value.length > 0 && value.length <= 80 && value.indexOf('/') < 0;
}

function travelTitle(origin, destination) { return '이동 / ' + origin + ' ' + destination; }

function travelFromTitle(title) {
  var match = normalizedTitle(title).match(/^이동\s*\/\s*(.+)$/);
  if (!match) return null;
  var route = match[1].split(/\s*\/\s*/)[0].trim();
  var parts = route.split(/\s+/).map(normalizeTravelLocation);
  if (!isValidTravelLocation(parts[0]) || !isValidTravelLocation(parts[1])) return null;
  return { origin: parts[0], destination: parts[1] };
}

function travelFromCalendarEvent(event) {
  var privateProperties = (event.extendedProperties && event.extendedProperties.private) || {};
  var origin = normalizeTravelLocation(privateProperties.timeOrigin);
  var destination = normalizeTravelLocation(privateProperties.timeDestination);
  if (isValidTravelLocation(origin) && isValidTravelLocation(destination)) return { origin: origin, destination: destination };
  return travelFromTitle(event.summary);
}

function travelCommand(command) {
  var travel = command && command.travel;
  if (!travel || typeof travel !== 'object' || Array.isArray(travel)) return null;
  var origin = normalizeTravelLocation(travel.origin);
  var destination = normalizeTravelLocation(travel.destination);
  if (!isValidTravelLocation(origin) || !isValidTravelLocation(destination)) return null;
  if (command.categoryId !== 'move' || String(command.title).trim() !== travelTitle(origin, destination)) return null;
  return { origin: origin, destination: destination };
}

function dateTimeForDatabase(value) {
  var date = new Date(value);
  if (isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 19).replace('T', ' ');
}

function upsertTravelHistoryEvents(entries) {
  var safe = (entries || []).filter(function (entry) {
    return entry && entry.eventId && entry.origin && entry.destination && entry.eventStart;
  });
  if (!safe.length) return;
  mutateStored('travel', {}, function (history) {
    safe.forEach(function (entry) { history[entry.eventId] = [entry.origin, entry.destination, entry.eventStart]; });
    var ids = Object.keys(history);
    if (ids.length > 600) {
      ids.sort(function (a, b) { return String(history[a][2]).localeCompare(String(history[b][2])); });
      ids.slice(0, ids.length - 600).forEach(function (id) { delete history[id]; });
    }
    return history;
  });
}

function listTravelLocationHistory() {
  var history = getStored('travel', {});
  var groups = { origins: {}, destinations: {} };
  Object.keys(history).forEach(function (id) {
    var row = history[id];
    [['origins', row[0]], ['destinations', row[1]]].forEach(function (pair) {
      var bucket = groups[pair[0]];
      var item = bucket[pair[1]] || { location: pair[1], usageCount: 0, lastUsedAt: null };
      item.usageCount += 1;
      if (!item.lastUsedAt || String(row[2]) > String(item.lastUsedAt)) item.lastUsedAt = row[2];
      bucket[pair[1]] = item;
    });
  });
  function format(bucket) {
    return Object.keys(bucket).map(function (key) { return bucket[key]; }).sort(function (left, right) {
      return right.usageCount - left.usageCount || String(right.lastUsedAt).localeCompare(String(left.lastUsedAt)) || left.location.localeCompare(right.location);
    });
  }
  return { origins: format(groups.origins), destinations: format(groups.destinations) };
}

function syncTravelHistoryLocations(connection) {
  if (!connection.calendar_id) return;
  var today = kstDate();
  var earliestDate = kstDate(new Date(Date.now() - 180 * 24 * 60 * 60 * 1000));
  var url = calendarUrl(connection.calendar_id, '/events') + '?' + queryString({
    timeMin: dateTimeAt(earliestDate, '00:00'),
    timeMax: dateTimeAt(nextDate(today), '00:00'),
    singleEvents: 'true',
    orderBy: 'startTime',
    q: '이동',
    maxResults: '250'
  });
  var result = fetchJson(url, { headers: authHeaders() });
  var entries = [];
  (result.items || []).forEach(function (event) {
    var travel = travelFromCalendarEvent(event);
    var eventStart = dateTimeForDatabase(event.start && event.start.dateTime);
    if (travel && event.id && eventStart) entries.push({ eventId: event.id, origin: travel.origin, destination: travel.destination, eventStart: eventStart });
  });
  upsertTravelHistoryEvents(entries);
}

/* ───────────────────────── 알림 (ntfy) ───────────────────────── */

function conciseMutationError(error) {
  return normalizedTitle((error && error.message) || 'Google Calendar 반영에 실패했습니다.').slice(0, 500) || 'Google Calendar 반영에 실패했습니다.';
}

function sendDevicePushNotification(title, content, options) {
  options = options || {};
  var topic = config().ntfyTopic;
  if (!topic) return { subscriptions: 0, accepted: 0, removed: 0, failed: 0 };
  var click = SITE_URL + (options.query ? '?' + options.query : '');
  var response = UrlFetchApp.fetch(NTFY_SERVER + '/', {
    method: 'post',
    contentType: 'application/json',
    muteHttpExceptions: true,
    payload: JSON.stringify({
      topic: topic,
      title: String(title).slice(0, 200),
      message: String(content).slice(0, 2000),
      click: click,
      priority: 4,
      tags: ['hourglass_flowing_sand']
    })
  });
  var ok = response.getResponseCode() >= 200 && response.getResponseCode() < 300;
  if (!ok) console.error('ntfy 전송 실패: ' + response.getResponseCode());
  return { subscriptions: 1, accepted: ok ? 1 : 0, removed: 0, failed: ok ? 0 : 1 };
}

/* ───────────────────────── 캘린더 조회·표시 ───────────────────────── */

function calendarEventsForDate(connection, date) {
  var items = [];
  var pageToken = null;
  do {
    var url = calendarUrl(connection.calendar_id, '/events') + '?' + queryString({
      timeMin: dateTimeAt(date, '00:00'),
      timeMax: dateTimeAt(nextDate(date), '00:00'),
      singleEvents: 'true',
      orderBy: 'startTime',
      maxResults: '250',
      pageToken: pageToken
    });
    var page = fetchJson(url, { headers: authHeaders() });
    Array.prototype.push.apply(items, page.items || []);
    pageToken = page.nextPageToken || null;
  } while (pageToken);
  return items;
}

function rawCalendarEventsForDate(connection, date) {
  if (!connection.calendar_id) throw calendarError('일정 기록 캘린더 연결을 다시 완료해 주세요.', 409);
  return calendarEventsForDate(connection, date);
}

function isHiddenOvernightMemo(event, color) {
  var start = event.start && event.start.dateTime;
  if (!start || (event.start && event.start.date)) return false;
  var hour = Number(kstParts(new Date(start)).hour);
  var lowered = color ? String(color).trim().toLowerCase() : '';
  var isYellow = event.colorId === '5' || lowered === '#fbd75b';
  var isRed = event.colorId === '11' || lowered === '#dc2127';
  return hour >= 2 && hour < 8 && (isYellow || isRed);
}

function calendarUpdateTime(event) {
  var updatedAt = new Date(event.updated || event.created || 0).getTime();
  return isFinite(updatedAt) ? updatedAt : 0;
}

function isPlannedEvent(event) {
  return Boolean(event.extendedProperties && event.extendedProperties.private && event.extendedProperties.private.timeEntryState === 'planned');
}

function plannedEventIsUnrecorded(event, allEvents, plannedDayAcknowledged) {
  if (!isPlannedEvent(event) || plannedDayAcknowledged) return false;
  var plannedEnd = new Date((event.end && event.end.dateTime) || 0).getTime();
  if (!isFinite(plannedEnd)) return true;
  return !(allEvents || []).some(function (candidate) { return calendarUpdateTime(candidate) > plannedEnd; });
}

function calendarItemsForDisplay(calendarEvents, defaultColor, palette, plannedDayAcknowledged) {
  var result = [];
  calendarEvents.forEach(function (event) {
    var isAllDay = Boolean(event.start && event.start.date);
    var color = event.colorId ? (palette[event.colorId] && palette[event.colorId].background) : defaultColor;
    var recordingState = event.transparency === 'transparent' || plannedEventIsUnrecorded(event, calendarEvents, plannedDayAcknowledged) ? 'planned' : 'recorded';
    if (isHiddenOvernightMemo(event, color)) return;
    result.push({
      id: event.id,
      etag: event.etag,
      title: event.summary || '(제목 없음)',
      start: (event.start && (event.start.dateTime || event.start.date)),
      end: (event.end && (event.end.dateTime || event.end.date)),
      isAllDay: isAllDay,
      color: color || defaultColor,
      colorId: event.colorId || null,
      recordingState: recordingState
    });
  });
  return result;
}

function calendarColorOptions(defaultColor, palette) {
  return SELECTABLE_COLOR_IDS.map(function (id) {
    return { id: id, color: id === 'default' ? defaultColor : ((palette[id] && palette[id].background) || FALLBACK_COLORS[id]) };
  });
}

function calendarColorContext(connection) {
  var cache = CacheService.getScriptCache();
  var cacheKey = 'colors:' + Utilities.base64EncodeWebSafe(connection.calendar_id).slice(0, 200);
  var cached = cache.get(cacheKey);
  if (cached) {
    try { return JSON.parse(cached); } catch (error) { /* 다시 조회 */ }
  }
  var palette = {};
  var defaultColor = '#c2e7ff';
  try { palette = fetchJson('https://www.googleapis.com/calendar/v3/colors', { headers: authHeaders() }).event || {}; } catch (error) { palette = {}; }
  try {
    var calendar = fetchJson('https://www.googleapis.com/calendar/v3/users/me/calendarList/' + encodeURIComponent(connection.calendar_id), { headers: authHeaders() });
    defaultColor = calendar.backgroundColor || defaultColor;
  } catch (error) { /* 기본색 유지 */ }
  var context = { palette: palette, defaultColor: defaultColor };
  if (Object.keys(palette).length) cache.put(cacheKey, JSON.stringify(context), 6 * 60 * 60);
  return context;
}

/* ───────────────────────── 계획 확정·10시 스냅샷 ───────────────────────── */

function shortKey(value) {
  var digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(value), Utilities.Charset.UTF_8);
  return digest.slice(0, 6).map(function (byte) { return ((byte + 256) % 256).toString(16); }).join('');
}

function hasPlannedDayAcknowledgement(date, calendarId) {
  var acknowledgements = getStored('ack', {});
  return Boolean(acknowledgements[shortKey(calendarId) + '|' + date]);
}

function acknowledgePlannedDay(date, calendarId) {
  mutateStored('ack', {}, function (acknowledgements) {
    acknowledgements[shortKey(calendarId) + '|' + date] = 1;
    var cutoff = kstDate(new Date(Date.now() - 40 * 24 * 60 * 60 * 1000));
    Object.keys(acknowledgements).forEach(function (key) { if (key.split('|')[1] < cutoff) delete acknowledgements[key]; });
    return acknowledgements;
  });
}

function hasStartedPlannedEvent(events, now) {
  now = now === undefined ? Date.now() : now;
  return events.some(function (event) {
    if (!isPlannedEvent(event) || !(event.start && event.start.dateTime) || !(event.end && event.end.dateTime) || event.transparency === 'transparent' || isHiddenOvernightMemo(event)) return false;
    var start = new Date(event.start.dateTime).getTime();
    return isFinite(start) && start <= now;
  });
}

function planAcknowledgementForOpenedView(calendarId, events, date) {
  var alreadyAcknowledged = hasPlannedDayAcknowledgement(date, calendarId);
  if (alreadyAcknowledged || date !== kstDate() || !hasStartedPlannedEvent(events)) return alreadyAcknowledged;
  acknowledgePlannedDay(date, calendarId);
  return true;
}

function snapshotKey(calendarId, date) { return 'snap:' + date + ':' + shortKey(calendarId); }

function getMorningPlanSnapshot(calendarId, date) {
  return readStored(snapshotKey(calendarId, date), null);
}

function saveMorningPlanSnapshot(calendarId, date, items) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date || ''))) throw new Error('계획 스냅샷 날짜가 올바르지 않습니다.');
  return withLock(function () {
    var key = snapshotKey(calendarId, date);
    if (props().getProperty(key)) return false;
    writeStored(key, { date: date, calendarId: calendarId, items: (items || []).slice(0, 1000), capturedAt: new Date().toISOString() });
    pruneSnapshots();
    return true;
  });
}

function pruneSnapshots() {
  var cutoff = kstDate(new Date(Date.now() - 120 * 24 * 60 * 60 * 1000));
  var all = props().getKeys();
  all.forEach(function (key) {
    var match = /^snap:(\d{4}-\d{2}-\d{2}):[0-9a-f]+$/.exec(key);
    if (match && match[1] < cutoff) deleteStored(key);
  });
}

function captureMorningPlanSnapshot(connection, events, date, captureWindowOpened) {
  if (!captureWindowOpened) return false;
  if (getMorningPlanSnapshot(connection.calendar_id, date)) return false;
  var context = calendarColorContext(connection);
  var items = calendarItemsForDisplay(events, context.defaultColor, context.palette);
  return saveMorningPlanSnapshot(connection.calendar_id, date, items);
}

/* ───────────────────────── 미기록 계산 ───────────────────────── */

function mergeTimeIntervals(intervals) {
  var merged = [];
  intervals.sort(function (left, right) { return left.start - right.start || left.end - right.end; }).forEach(function (interval) {
    var previous = lastItem(merged);
    if (previous && interval.start <= previous.end) previous.end = Math.max(previous.end, interval.end);
    else merged.push({ start: interval.start, end: interval.end });
  });
  return merged;
}

function eventIntervalForDate(event, date, throughMinute) {
  throughMinute = throughMinute === undefined ? 24 * 60 : throughMinute;
  if (!(event.start && event.start.dateTime) || !(event.end && event.end.dateTime) || event.transparency === 'transparent') return null;
  var start = Math.max(0, minutesFromDateStart(date, event.start.dateTime));
  var end = Math.min(throughMinute, minutesFromDateStart(date, event.end.dateTime));
  return end > start ? { start: start, end: end } : null;
}

function recordedIntervalsUntil(events, date, throughMinute, options) {
  options = options || {};
  var intervals = [];
  events.forEach(function (event) {
    if (isHiddenOvernightMemo(event)) return;
    if (!options.includeUnrecordedPlans && plannedEventIsUnrecorded(event, events, options.plannedDayAcknowledged)) return;
    var interval = eventIntervalForDate(event, date, throughMinute);
    if (interval) intervals.push(interval);
  });
  return mergeTimeIntervals(intervals);
}

function gapsForIntervals(intervals, throughMinute) {
  var gaps = [];
  var cursor = 0;
  intervals.forEach(function (interval) {
    if (interval.start > cursor) gaps.push({ start: cursor, end: interval.start });
    cursor = Math.max(cursor, interval.end);
  });
  if (cursor < throughMinute) gaps.push({ start: cursor, end: throughMinute });
  return gaps.filter(function (gap) { return gap.end > gap.start; });
}

function recordGapsUntil(events, date, throughMinute, options) {
  var safeThroughMinute = Math.max(0, Math.min(24 * 60, throughMinute));
  if (safeThroughMinute <= 0) return [];
  return gapsForIntervals(recordedIntervalsUntil(events, date, safeThroughMinute, options), safeThroughMinute);
}

function recordGapsForNow(events, date, plannedDayAcknowledged) {
  var nowMinute = Math.max(0, Math.min(24 * 60, minutesFromDateStart(date, kstDateTime(new Date()))));
  return recordGapsUntil(events, date, nowMinute, { plannedDayAcknowledged: plannedDayAcknowledged });
}

function notificationGapsForNow(events, date, plannedDayAcknowledged) {
  return recordGapsForNow(events, date, plannedDayAcknowledged)
    .map(function (gap) { return gap.start < 7 * 60 && gap.end > 60 ? { start: 7 * 60, end: gap.end } : gap; })
    .filter(function (gap) { return gap.end > gap.start; });
}

function eventCoversMinute(event, events, date, minute, plannedDayAcknowledged) {
  if (isHiddenOvernightMemo(event) || plannedEventIsUnrecorded(event, events, plannedDayAcknowledged)) return false;
  var interval = eventIntervalForDate(event, date);
  return Boolean(interval && interval.start <= minute && interval.end > minute);
}

function unrecordedPlannedEventAtMinute(events, date, minute, plannedDayAcknowledged) {
  if (plannedDayAcknowledged) return null;
  return events.filter(function (event) {
    if (isHiddenOvernightMemo(event) || !plannedEventIsUnrecorded(event, events, plannedDayAcknowledged)) return false;
    var interval = eventIntervalForDate(event, date);
    return Boolean(interval && interval.start <= minute && interval.end > minute);
  })[0] || null;
}

function plannedGapNotificationDeferral(events, date, minute, plannedDayAcknowledged) {
  var plan = unrecordedPlannedEventAtMinute(events, date, minute, plannedDayAcknowledged);
  if (!plan) return null;
  var planInterval = eventIntervalForDate(plan, date);
  if (!planInterval) return null;
  var actualEmptyMinutesBeforePlan = recordGapsUntil(events, date, planInterval.start, { includeUnrecordedPlans: true, plannedDayAcknowledged: true })
    .reduce(function (total, gap) { return total + (gap.end - gap.start); }, 0);
  return actualEmptyMinutesBeforePlan < 30 ? { plan: plan, actualEmptyMinutesBeforePlan: actualEmptyMinutesBeforePlan } : null;
}

function missingRecordStartsWithinFiveMinutes(events, date, plannedDayAcknowledged) {
  var currentMinute = Math.max(0, Math.min(24 * 60 - 1, minutesFromDateStart(date, kstDateTime(new Date()))));
  var currentIsRecorded = events.some(function (event) { return eventCoversMinute(event, events, date, currentMinute, plannedDayAcknowledged); });
  if (!currentIsRecorded) return null;
  var lastMinute = Math.min(24 * 60 - 1, currentMinute + 5);
  for (var minute = currentMinute + 1; minute <= lastMinute; minute += 1) {
    if (minute >= 60 && minute < 7 * 60) continue;
    var covered = events.some(function (event) { return eventCoversMinute(event, events, date, minute, plannedDayAcknowledged); });
    if (!covered) return minute;
  }
  return null;
}

function notificationMilestoneMinutes(duration) {
  if (duration < 5) return null;
  if (duration < 30) return 5;
  var milestone = 30;
  while (milestone * 2 <= duration) milestone *= 2;
  return milestone;
}

/* 알림 발송 기록: 같은 공백·단계에 한 번만, 실패 시 5분 뒤 최대 3회 */
function gapDeliveryKey(calendarId, gapKey, milestoneMinutes) { return shortKey(calendarId) + '|' + gapKey + '|' + milestoneMinutes; }

function claimGapNotification(calendarId, gapKey, gapDate, milestoneMinutes) {
  var claimed = false;
  mutateStored('gapN', {}, function (deliveries) {
    var key = gapDeliveryKey(calendarId, gapKey, milestoneMinutes);
    var now = Date.now();
    var item = deliveries[key] || { status: 'pending', attempts: 0, nextRetryAt: 0, updatedAt: now, gapDate: gapDate };
    if (item.status === 'sending' && now - item.updatedAt > 5 * 60 * 1000) { item.status = 'failed'; item.nextRetryAt = now; }
    if ((item.status === 'pending' || item.status === 'failed') && item.attempts < 3 && (!item.nextRetryAt || item.nextRetryAt <= now)) {
      item.status = 'sending';
      item.attempts += 1;
      item.updatedAt = now;
      claimed = true;
    }
    deliveries[key] = item;
    var cutoff = kstDate(new Date(now - 3 * 24 * 60 * 60 * 1000));
    Object.keys(deliveries).forEach(function (existing) { if (String(deliveries[existing].gapDate) < cutoff) delete deliveries[existing]; });
    return deliveries;
  });
  return claimed;
}

function finishGapNotification(calendarId, gapKey, milestoneMinutes, succeeded) {
  mutateStored('gapN', {}, function (deliveries) {
    var key = gapDeliveryKey(calendarId, gapKey, milestoneMinutes);
    var item = deliveries[key];
    if (!item || item.status !== 'sending') return deliveries;
    item.status = succeeded ? 'sent' : 'failed';
    item.nextRetryAt = succeeded ? 0 : Date.now() + 5 * 60 * 1000;
    item.updatedAt = Date.now();
    return deliveries;
  });
}

/* ───────────────────────── 45분 수업 자동 60분 ───────────────────────── */

function isLessonEvent(event) { return /^수업\s*\/\s*/.test(normalizedTitle(event.summary)); }

function eventDurationMinutes(event) {
  if (!(event.start && event.start.dateTime) || !(event.end && event.end.dateTime)) return 0;
  return Math.round((new Date(event.end.dateTime).getTime() - new Date(event.start.dateTime).getTime()) / 60000);
}

function isFutureScheduledEvent(event) {
  if (event.start && event.start.dateTime) return new Date(event.start.dateTime).getTime() > Date.now();
  return Boolean(event.start && event.start.date) && event.start.date > kstDate();
}

function autoLessonExtensionRange(event, date, now) {
  now = now === undefined ? Date.now() : now;
  if (!isLessonEvent(event) || eventDurationMinutes(event) !== 45 || !(event.start && event.start.dateTime) || !(event.end && event.end.dateTime)) return null;
  if (kstDate(new Date(event.start.dateTime)) !== date) return null;
  if (new Date(event.end.dateTime).getTime() > now - 60 * 60 * 1000) return null;
  var startMinute = Number(kstParts(new Date(event.start.dateTime)).minute);
  if ([0, 15, 30, 45].indexOf(startMinute) < 0) return null;
  var extendAfter = startMinute === 0 || startMinute === 30;
  var beforeStart = addMinutes(event.start.dateTime, -15);
  var afterEnd = addMinutes(event.end.dateTime, 15);
  if (kstDate(new Date(beforeStart)) !== date || kstDate(new Date(afterEnd)) !== date) return null;
  return {
    start: extendAfter ? event.start.dateTime : beforeStart,
    end: extendAfter ? afterEnd : event.end.dateTime,
    extension: extendAfter ? 'after' : 'before'
  };
}

function notifyAutoLessonFailure(event, error) {
  var eventId = event.id || ((event.start && event.start.dateTime) || 'lesson') + ':' + (event.summary || '');
  var shouldSend = false;
  mutateStored('autoLessonNotified', {}, function (sent) {
    var last = sent[eventId] || 0;
    if (Date.now() - last >= 60 * 60 * 1000) { sent[eventId] = Date.now(); shouldSend = true; }
    Object.keys(sent).forEach(function (key) { if (Date.now() - sent[key] > 3 * 24 * 60 * 60 * 1000) delete sent[key]; });
    return sent;
  });
  if (!shouldSend) return;
  var content = ((event.summary || '수업') + '\n' + ((event.start && event.start.dateTime) || '') + '\n' + conciseMutationError(error)).trim();
  try { sendDevicePushNotification('Time: 수업 자동 변경 실패', content, { query: 'date=' + encodeURIComponent(kstDate()) }); } catch (pushError) { console.error(pushError.message); }
}

function autoExtendPastLessons(connection, events, date, enabled) {
  if (!enabled) return { enabled: false, candidates: 0, extended: 0, skipped: 0 };
  var candidates = events.map(function (event) { return { event: event, range: autoLessonExtensionRange(event, date) }; }).filter(function (item) { return item.range; });
  if (!candidates.length) return { enabled: true, candidates: 0, extended: 0, skipped: 0 };
  var extended = 0;
  var skipped = 0;
  candidates.forEach(function (candidate) {
    var event = candidate.event;
    var range = candidate.range;
    try {
      var eventUrl = calendarUrl(connection.calendar_id, '/events/' + encodeURIComponent(event.id));
      googleRequest(eventUrl, 'PATCH', {
        start: { dateTime: range.start, timeZone: TIME_ZONE },
        end: { dateTime: range.end, timeZone: TIME_ZONE },
        extendedProperties: { private: timeEntryPrivateProperties(range.start, (event.extendedProperties && event.extendedProperties.private) || {}) }
      }, event.etag);
      extended += 1;
    } catch (error) {
      if (error.status === 412) { skipped += 1; return; }
      notifyAutoLessonFailure(event, error);
      console.error('수업 자동 변경 실패: ' + error.message);
    }
  });
  return { enabled: true, candidates: candidates.length, extended: extended, skipped: skipped };
}

/* ───────────────────────── 5분 감시 작업 ───────────────────────── */

function runGapWatchForConnection(connection) {
  var date = kstDate();
  var started = kstParts(new Date());
  var startedMinute = Number(started.hour) * 60 + Number(started.minute);
  var captureWindowOpened = startedMinute >= 10 * 60 && startedMinute <= 10 * 60 + 9;
  var autoLessonExtensionEnabled = config().autoLesson !== false;
  var events = rawCalendarEventsForDate(connection, date);
  var plannedDayAcknowledged = hasPlannedDayAcknowledgement(date, connection.calendar_id);
  var morningPlanSnapshotCaptured = false;
  try { morningPlanSnapshotCaptured = captureMorningPlanSnapshot(connection, events, date, captureWindowOpened); } catch (error) { console.error('10시 계획 저장 실패: ' + error.message); }
  var autoLessons = autoExtendPastLessons(connection, events, date, autoLessonExtensionEnabled);
  var currentMinute = Math.max(0, Math.min(24 * 60 - 1, minutesFromDateStart(date, kstDateTime(new Date()))));
  var gaps = notificationGapsForNow(events, date, plannedDayAcknowledged);
  var upcomingGapStart = missingRecordStartsWithinFiveMinutes(events, date, plannedDayAcknowledged);
  var activePlanDeferral = plannedGapNotificationDeferral(events, date, currentMinute, plannedDayAcknowledged);
  var upcomingPlanDeferral = upcomingGapStart === null ? null : plannedGapNotificationDeferral(events, date, upcomingGapStart, plannedDayAcknowledged);
  var sent = 0;
  var query = 'date=' + encodeURIComponent(date);

  function deliver(gapKey, milestone, content, gapMinute) {
    if (!claimGapNotification(connection.calendar_id, gapKey, date, milestone)) return;
    var ok = false;
    try {
      var push = sendDevicePushNotification('TIME', content, { query: query + '&gap=' + encodeURIComponent(minutesToTime(gapMinute)) });
      ok = push.accepted > 0;
      if (ok) sent += 1;
    } catch (error) {
      console.error('미기록 알림 전송 실패: ' + error.message);
    }
    finishGapNotification(connection.calendar_id, gapKey, milestone, ok);
  }

  if (upcomingGapStart !== null && !upcomingPlanDeferral) {
    deliver(date + ':' + minutesToTime(upcomingGapStart), 1, minutesToTime(upcomingGapStart) + '부터 기록이 비게 됩니다. (5분 이내)', upcomingGapStart);
  }
  (activePlanDeferral ? [] : gaps).forEach(function (gap) {
    var milestone = notificationMilestoneMinutes(gap.end - gap.start);
    if (!milestone) return;
    deliver(date + ':' + minutesToTime(gap.start), milestone, '현재 ' + minutesToTime(gap.start) + '부터 ' + (gap.end - gap.start) + '분간 기록이 비어 있는 상태입니다.', gap.start);
  });
  return {
    date: date,
    activeGaps: gaps.length,
    upcomingGapStart: upcomingGapStart === null ? null : minutesToTime(upcomingGapStart),
    sent: sent,
    autoLessons: autoLessons,
    plannedDayAcknowledged: plannedDayAcknowledged,
    morningPlanSnapshotCaptured: morningPlanSnapshotCaptured,
    notificationsDeferredForPlan: Boolean(activePlanDeferral || upcomingPlanDeferral)
  };
}

var WATCH_EVERY_MINUTES = 3;

/** 1분마다 불리고, 3분마다(KST 00·03·06…분) 실제 확인을 한다. */
function gapWatch() {
  var started = kstParts(new Date());
  var startedMinute = Number(started.hour) * 60 + Number(started.minute);
  if (startedMinute >= 60 && startedMinute < 7 * 60) return { ok: true, skipped: 'night' };
  if (startedMinute % WATCH_EVERY_MINUTES !== 0) return { ok: true, skipped: 'interval' };
  try {
    var result = runGapWatchForConnection(getConnection());
    console.log('확인 ' + started.hour + ':' + started.minute + ' · 빈 시간 ' + result.activeGaps + '개 · 알림 ' + result.sent + '건' +
      (result.upcomingGapStart ? ' · 곧 빔 ' + result.upcomingGapStart : '') + (result.notificationsDeferredForPlan ? ' · 계획 중이라 보류' : '') +
      (result.autoLessons.extended ? ' · 수업 연장 ' + result.autoLessons.extended : '') + (result.morningPlanSnapshotCaptured ? ' · 10시 계획 저장' : ''));
    return { ok: true, result: result };
  } catch (error) {
    console.error('미기록 감시 실패: ' + error.message);
    return { ok: false, error: conciseMutationError(error) };
  }
}

/* ───────────────────────── 일정 변경 ───────────────────────── */

function colorIdForTitle(title) {
  var normalized = String(title).replace(/[\u0000-\u001F\u007F]/g, '').trim();
  if (/^(식사|잠|이동|휴식|세면|출근|취침 준비)(?:\s*\/|$)/.test(normalized)) return '8';
  if (/^(웨이트 운동|운동|러닝|데이트|미용실|산책|독서|픽업)(?:\s*\/|$)/.test(normalized)) return '6';
  return '';
}

function timeEntryPrivateProperties(start, existingProperties) {
  var properties = Object.assign({}, existingProperties || {});
  var startAt = new Date(start).getTime();
  if (!isFinite(startAt)) return properties;
  var planned = startAt > Date.now();
  properties.timeEntryState = planned ? 'planned' : 'recorded';
  if (planned) properties.timeEntryPlannedAt = new Date().toISOString();
  else properties.timeEntryRecordedAt = new Date().toISOString();
  return properties;
}

function eventBody(title, start, end, travel, existingProperties, requestedColorId) {
  var colorId = requestedColorId === undefined ? colorIdForTitle(title) : (requestedColorId === 'default' ? '' : requestedColorId);
  var privateProperties = timeEntryPrivateProperties(start, existingProperties);
  if (travel) { privateProperties.timeOrigin = travel.origin; privateProperties.timeDestination = travel.destination; }
  var body = {
    summary: title,
    extendedProperties: { private: privateProperties },
    start: { dateTime: start, timeZone: TIME_ZONE },
    end: { dateTime: end, timeZone: TIME_ZONE }
  };
  if (colorId) body.colorId = colorId;
  return body;
}

function titleUpdateBody(title, travel, start, existingProperties, requestedColorId) {
  var colorId = requestedColorId === undefined ? colorIdForTitle(title) : (requestedColorId === 'default' ? '' : requestedColorId);
  var privateProperties = timeEntryPrivateProperties(start, existingProperties);
  if (travel) { privateProperties.timeOrigin = travel.origin; privateProperties.timeDestination = travel.destination; }
  var body = { summary: title };
  if (colorId) body.colorId = colorId;
  if (Object.keys(privateProperties).length) body.extendedProperties = { private: privateProperties };
  return body;
}

function titleOnlyUpdateBody(title, start, existingProperties) {
  var privateProperties = timeEntryPrivateProperties(start, existingProperties);
  var body = { summary: title };
  if (Object.keys(privateProperties).length) body.extendedProperties = { private: privateProperties };
  return body;
}

function privateOf(event) { return (event.extendedProperties && event.extendedProperties.private) || {}; }

function resolveCalendarChange(connection, command) {
  var travel = travelCommand(command);
  var sourceStart = dateTimeAt(command.date, command.startTime);
  var sourceEnd = addMinutes(sourceStart, 30);
  var destinationDate = command.destinationDate || command.date;
  var collectionUrl = calendarUrl(connection.calendar_id, '/events');

  if (command.action === 'create' || command.action === 'parallel') {
    var createdEnd = command.slotCount > 1 ? addMinutes(sourceStart, 30 * command.slotCount) : sourceEnd;
    return { created: googleRequest(collectionUrl, 'POST', eventBody(command.title, sourceStart, createdEnd, travel, {}, command.colorId)) };
  }

  var eventUrl = calendarUrl(connection.calendar_id, '/events/' + encodeURIComponent(command.eventId));
  var original = googleRequest(eventUrl, 'GET');
  if (original.etag !== command.etag && !command.queueRebase) throw calendarError('다른 기기에서 일정이 바뀌었습니다. 새로고침 후 다시 시도해 주세요.', 412);
  var eventEtag = original.etag;
  if (command.action === 'extend_lesson_60' && isFutureScheduledEvent(original)) throw calendarError('미래 수업은 60분으로 자동 연장할 수 없습니다. 수업이 지난 뒤 다시 시도해 주세요.');
  if (isLessonEvent(original) && isFutureScheduledEvent(original) && !command.futureAcknowledged) throw calendarError('미래 수업 변경은 경고 확인이 필요합니다.', 409);
  var originalStart = original.start && (original.start.dateTime || original.start.date);

  if (command.action === 'set_color') {
    return { updated: googleRequest(eventUrl, 'PATCH', { colorId: command.colorId === 'default' ? null : command.colorId }, eventEtag) };
  }
  if (command.action === 'delete') {
    googleRequest(eventUrl, 'DELETE', null, eventEtag);
    return { deleted: true };
  }
  if (command.action === 'update') {
    return { updated: googleRequest(eventUrl, 'PATCH', titleUpdateBody(command.title, travel, originalStart, privateOf(original), command.colorId), eventEtag) };
  }
  if (command.action === 'rename') {
    return { updated: googleRequest(eventUrl, 'PATCH', titleOnlyUpdateBody(command.title, originalStart, privateOf(original)), eventEtag) };
  }
  if (command.action === 'replace') {
    return { replaced: googleRequest(eventUrl, 'PATCH', eventBody(command.title, sourceStart, sourceEnd, travel, privateOf(original), command.colorId), eventEtag) };
  }
  if (command.action === 'move' || command.action === 'relocate') {
    if (!(original.start && original.start.dateTime) || !(original.end && original.end.dateTime)) throw calendarError('종일 일정은 이 화면에서 옮길 수 없습니다.');
    var originalDuration = Math.max(1, Math.round((new Date(original.end.dateTime) - new Date(original.start.dateTime)) / 60000));
    var moveStart = dateTimeAt(destinationDate, command.moveStartTime);
    var moveEnd = addMinutes(moveStart, originalDuration);
    if (originalDuration > 24 * 60) throw calendarError('24시간 이하의 시간 일정만 이 화면에서 옮길 수 있습니다.');
    var moveBody = {
      start: { dateTime: moveStart, timeZone: TIME_ZONE },
      end: { dateTime: moveEnd, timeZone: TIME_ZONE },
      extendedProperties: { private: timeEntryPrivateProperties(moveStart, privateOf(original)) }
    };
    if (command.action === 'relocate') return { moved: googleRequest(eventUrl, 'PATCH', moveBody, eventEtag) };
    var created = googleRequest(collectionUrl, 'POST', eventBody(command.title, sourceStart, sourceEnd, travel, {}, command.colorId));
    try {
      return { created: created, moved: googleRequest(eventUrl, 'PATCH', moveBody, eventEtag) };
    } catch (error) {
      try { googleRequest(calendarUrl(connection.calendar_id, '/events/' + encodeURIComponent(created.id)), 'DELETE', null, created.etag); } catch (cleanupError) { /* 무시 */ }
      throw error;
    }
  }
  if (command.action === 'adjust_duration' || command.action === 'extend_30') {
    if (!(original.start && original.start.dateTime) || !(original.end && original.end.dateTime)) throw calendarError('종일 일정은 이 화면에서 시간 간격을 바꿀 수 없습니다.');
    var targetDuration = command.action === 'extend_30' ? eventDurationMinutes(original) + 30 : command.durationMinutes;
    var updated = googleRequest(eventUrl, 'PATCH', {
      end: { dateTime: addMinutes(original.start.dateTime, targetDuration), timeZone: TIME_ZONE },
      extendedProperties: { private: timeEntryPrivateProperties(original.start.dateTime, privateOf(original)) }
    }, eventEtag);
    return { updated: updated, durationMinutes: targetDuration };
  }
  if (command.action === 'extend_lesson_60') {
    if (!isLessonEvent(original) || eventDurationMinutes(original) !== 45 || !(original.start && original.start.dateTime) || !(original.end && original.end.dateTime)) throw calendarError('지난 45분 수업만 1시간으로 변경할 수 있습니다.');
    if (new Date(original.end.dateTime).getTime() > Date.now()) throw calendarError('수업이 끝난 뒤에만 1시간으로 변경할 수 있습니다.');
    var startMinute = Number(kstParts(new Date(original.start.dateTime)).minute);
    if ([0, 15, 30, 45].indexOf(startMinute) < 0) throw calendarError('15분 단위로 시작한 수업만 1시간으로 변경할 수 있습니다.');
    var extendAfter = startMinute === 0 || startMinute === 30;
    var start = extendAfter ? original.start.dateTime : addMinutes(original.start.dateTime, -15);
    var end = extendAfter ? addMinutes(original.end.dateTime, 15) : original.end.dateTime;
    var lessonUpdated = googleRequest(eventUrl, 'PATCH', {
      start: { dateTime: start, timeZone: TIME_ZONE },
      end: { dateTime: end, timeZone: TIME_ZONE },
      extendedProperties: { private: timeEntryPrivateProperties(start, privateOf(original)) }
    }, eventEtag);
    return { updated: lessonUpdated, extension: extendAfter ? 'after' : 'before' };
  }
  throw calendarError('지원하지 않는 일정 변경 방식입니다.');
}

function isTemporaryCalendarEventId(value) { return typeof value === 'string' && /^pending-[A-Za-z0-9-]{8,160}$/.test(value); }

var MUTATION_ACTIONS = ['create', 'parallel', 'replace', 'move', 'relocate', 'update', 'rename', 'delete', 'set_color', 'adjust_duration', 'extend_30', 'extend_lesson_60'];
var EXISTING_EVENT_ACTIONS = ['replace', 'move', 'relocate', 'update', 'rename', 'delete', 'set_color', 'adjust_duration', 'extend_30', 'extend_lesson_60'];

function commandIsValid(command) {
  if (!command || typeof command !== 'object') return false;
  var hasTemporaryEventId = isTemporaryCalendarEventId(command.eventId);
  return isValidDate(command.date) &&
    isValidTime(command.startTime) &&
    typeof command.title === 'string' && command.title.trim().length > 0 && command.title.trim().length <= 180 &&
    MUTATION_ACTIONS.indexOf(command.action) >= 0 &&
    (command.categoryId === undefined || command.categoryId === null || (typeof command.categoryId === 'string' && command.categoryId.length > 0 && command.categoryId.length <= 120)) &&
    (command.colorId === undefined || (typeof command.colorId === 'string' && SELECTABLE_COLOR_IDS.indexOf(command.colorId) >= 0)) &&
    (command.travel === undefined || command.travel === null || Boolean(travelCommand(command))) &&
    (command.futureAcknowledged === undefined || typeof command.futureAcknowledged === 'boolean') &&
    (command.destinationDate === undefined || isValidDate(command.destinationDate)) &&
    (command.clientEventId === undefined || isTemporaryCalendarEventId(command.clientEventId)) &&
    (command.createdClientEventId === undefined || isTemporaryCalendarEventId(command.createdClientEventId)) &&
    (EXISTING_EVENT_ACTIONS.indexOf(command.action) < 0 ||
      (typeof command.eventId === 'string' && command.eventId.length > 0 && (hasTemporaryEventId || (typeof command.etag === 'string' && command.etag.length > 0)))) &&
    (['move', 'relocate'].indexOf(command.action) < 0 || isValidTime(command.moveStartTime)) &&
    (command.slotCount === undefined || (Math.floor(command.slotCount) === command.slotCount && command.slotCount >= 1 && command.slotCount <= 48)) &&
    (command.action !== 'adjust_duration' || (
      Math.floor(command.durationMinutes) === command.durationMinutes &&
      command.durationMinutes >= 30 && command.durationMinutes <= 24 * 60 && command.durationMinutes % 15 === 0
    ));
}

function shouldRecordQuickCategoryUse(command) {
  return typeof command.categoryId === 'string' && command.categoryId.length > 0 && ['create', 'parallel', 'replace', 'update'].indexOf(command.action) >= 0;
}

function recordQuickCategoryUse(categoryId) {
  mutateStored('qcu', {}, function (usage) {
    var item = usage[categoryId] || { count: 0, lastUsedAt: null };
    item.count = Number(item.count || 0) + 1;
    item.lastUsedAt = new Date().toISOString();
    usage[categoryId] = item;
    return usage;
  });
}

function saveEventReference(clientEventId, calendarEventId) {
  mutateStored('refs', [], function (refs) {
    refs.push([clientEventId, calendarEventId]);
    return refs.slice(-300);
  });
}

function eventReference(clientEventId) {
  var refs = readStored('refs', []);
  for (var index = refs.length - 1; index >= 0; index -= 1) if (refs[index][0] === clientEventId) return refs[index][1];
  return null;
}

function applyCalendarMutation(command) {
  var referencedEventId = isTemporaryCalendarEventId(command.eventId) ? eventReference(command.eventId) : null;
  if (isTemporaryCalendarEventId(command.eventId) && !referencedEventId) throw calendarError('이전 일정 저장이 완료되지 않았습니다. 잠시 후 다시 동기화해 주세요.', 409);
  var executable = referencedEventId ? Object.assign({}, command, { eventId: referencedEventId, etag: undefined, queueRebase: true }) : command;
  var calendarId = typeof executable.calendarId === 'string' ? executable.calendarId.trim() : '';
  if (!calendarId) throw calendarError('이전 일정의 대상 캘린더를 확인하지 못했습니다. 다시 기록해 주세요.', 409);
  var connection = Object.assign({}, getConnection(), { calendar_id: calendarId });
  var result = resolveCalendarChange(connection, executable);
  var createdClientEventId = command.clientEventId || command.createdClientEventId;
  if (createdClientEventId && result.created && result.created.id) saveEventReference(createdClientEventId, result.created.id);
  if (shouldRecordQuickCategoryUse(executable)) {
    try { recordQuickCategoryUse(executable.categoryId); } catch (error) { console.error('빠른 등록 사용 기록 실패: ' + error.message); }
  }
  var travel = travelCommand(executable);
  var changedEvent = result.created || result.updated || result.replaced;
  var eventStart = dateTimeForDatabase((changedEvent && changedEvent.start && changedEvent.start.dateTime) || dateTimeAt(executable.date, executable.startTime));
  if (travel && changedEvent && changedEvent.id && eventStart) {
    try { upsertTravelHistoryEvents([{ eventId: changedEvent.id, origin: travel.origin, destination: travel.destination, eventStart: eventStart }]); } catch (error) { console.error(error.message); }
  }
  return result;
}

function recordJob(job) {
  mutateStored('jobs', [], function (jobs) {
    jobs.push(job);
    var cutoff = Date.now() - 14 * 24 * 60 * 60 * 1000;
    return jobs.filter(function (item) { return new Date(item.createdAt).getTime() >= cutoff; }).slice(-200);
  });
}

function publicJob(job) {
  return { jobId: job.jobId, connectionId: CONNECTION_ID, status: job.status, error: job.error || null, createdAt: job.createdAt, startedAt: job.createdAt, completedAt: job.completedAt };
}

function getCalendarMutationSummary() {
  var jobs = getStored('jobs', []);
  var summary = { pending: 0, processing: 0, succeeded: 0, failed: 0, recentFailures: [] };
  jobs.forEach(function (job) { summary[job.status] = (summary[job.status] || 0) + 1; });
  summary.recentFailures = jobs.filter(function (job) { return job.status === 'failed'; }).reverse().slice(0, 20).map(function (job) {
    return { jobId: job.jobId, title: job.title || '일정', error: job.error, createdAt: job.createdAt, completedAt: job.completedAt };
  });
  return summary;
}

/* ───────────────────────── 빠른 등록·패턴 분석 ───────────────────────── */

function normalizedProfileTitle(value) {
  return String(value || '').replace(/[\u0000-\u001F\u007F]/g, '').replace(/\s+/g, ' ').trim().slice(0, 180);
}

function profileCategoryId(title) {
  var digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, CONNECTION_ID + ':' + title, Utilities.Charset.UTF_8);
  var hex = digest.map(function (byte) { var value = (byte + 256) % 256; return (value < 16 ? '0' : '') + value.toString(16); }).join('');
  return 'learned-' + hex.slice(0, 20);
}

function customCategoryId(title) {
  var digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'custom:' + title, Utilities.Charset.UTF_8);
  var hex = digest.map(function (byte) { var value = (byte + 256) % 256; return (value < 16 ? '0' : '') + value.toString(16); }).join('');
  return 'learned-' + hex.slice(0, 20);
}

function kstMonthStart(value, offset) {
  var match = /^(\d{4})-(\d{2})-\d{2}$/.exec(value || kstDate());
  if (!match) return value;
  var date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1 + (offset || 0), 1));
  return date.toISOString().slice(0, 10);
}

function profileAnalysisWindow() {
  var monthStart = kstMonthStart(kstDate(), 0);
  return { windowStart: kstMonthStart(monthStart, -2), windowEnd: kstMonthStart(monthStart, 1) };
}

function profileSpaceDelimiterSegments(titles) {
  var evidenceBySegment = {};
  titles.forEach(function (item) {
    var title = normalizedProfileTitle(item.title);
    var slashParts = title.split(/\s*\/\s*/).map(normalizedProfileTitle).filter(Boolean);
    slashParts.forEach(function (part, index) {
      var words = part.split(' ').filter(Boolean);
      if (words.length > 1) {
        var segment = slashParts.slice(0, index).concat([words[0]]).join(' / ');
        var evidence = evidenceBySegment[segment] || { suffixes: {}, count: 0 };
        evidence.suffixes[words.slice(1).join(' ')] = true;
        evidence.count += Math.max(1, Number(item.count || 0));
        evidenceBySegment[segment] = evidence;
      }
    });
  });
  var result = {};
  Object.keys(evidenceBySegment).forEach(function (segment) {
    var evidence = evidenceBySegment[segment];
    if (Object.keys(evidence.suffixes).length >= 2 && evidence.count >= 3) result[segment] = true;
  });
  return result;
}

function profileTitleSegments(title, spaceDelimiterSegments) {
  var slashParts = normalizedProfileTitle(title).split(/\s*\/\s*/).map(normalizedProfileTitle).filter(Boolean);
  var result = [];
  slashParts.forEach(function (part, index) {
    var words = part.split(' ').filter(Boolean);
    var segment = slashParts.slice(0, index).concat([words[0]]).join(' / ');
    if (words.length > 1 && spaceDelimiterSegments[segment]) { result.push(words[0]); result.push(words.slice(1).join(' ')); }
    else result.push(part);
  });
  return result;
}

function profileFromCalendarEvents(events) {
  var titles = {};
  events.forEach(function (event) {
    var title = normalizedProfileTitle(event.summary);
    if (!title || (event.start && event.start.date) || !(event.start && event.start.dateTime) || event.transparency === 'transparent') return;
    var item = titles[title] || { title: title, count: 0, lastUsedAt: 0, colors: {} };
    item.count += 1;
    item.lastUsedAt = Math.max(item.lastUsedAt, new Date(event.start.dateTime).getTime() || 0);
    var colorId = event.colorId || 'default';
    item.colors[colorId] = (item.colors[colorId] || 0) + 1;
    titles[title] = item;
  });
  var selected = Object.keys(titles).map(function (key) { return titles[key]; })
    .sort(function (left, right) { return right.count - left.count || right.lastUsedAt - left.lastUsedAt || left.title.localeCompare(right.title, 'ko'); })
    .slice(0, 32);
  var spaceDelimiterSegments = profileSpaceDelimiterSegments(selected);
  var roots = [];
  selected.forEach(function (item) {
    var parts = profileTitleSegments(item.title, spaceDelimiterSegments);
    var rankedColors = Object.keys(item.colors).map(function (key) { return [key, item.colors[key]]; })
      .sort(function (left, right) { return right[1] - left[1] || left[0].localeCompare(right[0]); });
    var colorId = (rankedColors[0] && rankedColors[0][0]) || 'default';
    var level = roots;
    var prefix = '';
    parts.forEach(function (part, index) {
      prefix = prefix ? prefix + ' / ' + part : part;
      var node = level.filter(function (candidate) { return candidate.label === part; })[0];
      var last = index === parts.length - 1;
      if (!node) {
        node = { id: profileCategoryId(prefix), label: part, colorId: colorId, analysisCount: 0, analysisLastUsedAt: 0 };
        level.push(node);
      }
      node.analysisCount = Number(node.analysisCount || 0) + item.count;
      node.analysisLastUsedAt = Math.max(Number(node.analysisLastUsedAt || 0), item.lastUsedAt);
      if (last) { node.title = item.title; node.colorId = colorId; }
      else { if (!Array.isArray(node.children)) node.children = []; level = node.children; }
    });
  });
  function sortNodes(nodes) {
    return nodes.sort(function (left, right) {
      return Number(right.analysisCount || 0) - Number(left.analysisCount || 0) || Number(right.analysisLastUsedAt || 0) - Number(left.analysisLastUsedAt || 0) || left.label.localeCompare(right.label, 'ko');
    }).map(function (node) {
      var safe = Object.assign({}, node);
      if (safe.children) safe.children = sortNodes(safe.children);
      return safe;
    });
  }
  return sortNodes(roots);
}

function loadHistoricalCalendarEvents(connection, window) {
  var events = [];
  var pageToken = null;
  do {
    var url = calendarUrl(connection.calendar_id, '/events') + '?' + queryString({
      timeMin: dateTimeAt(window.windowStart, '00:00'), timeMax: dateTimeAt(window.windowEnd, '00:00'),
      singleEvents: 'true', orderBy: 'startTime', maxResults: '1000', pageToken: pageToken
    });
    var response = fetchJson(url, { headers: authHeaders() });
    Array.prototype.push.apply(events, response.items || []);
    pageToken = response.nextPageToken || null;
  } while (pageToken);
  return events;
}

function sanitizeProfileCategories(items, depth, seen, parentPath) {
  depth = depth || 0;
  seen = seen || {};
  parentPath = parentPath || '';
  if (!Array.isArray(items) || depth > 5) return [];
  var result = [];
  items.slice(0, 80).forEach(function (item) {
    var label = normalizedProfileTitle(item && item.label);
    var title = normalizedProfileTitle(item && item.title);
    var prefix = normalizedProfileTitle(item && item.prefix);
    var path = parentPath ? parentPath + ' / ' + label : label;
    // 예전 저장분 복구: 하위 항목의 제목이 자기 이름만 남은 경우 전체 경로로 고친다.
    if (depth > 0 && title && title === label && title.indexOf('/') < 0) title = path;
    var rawId = String((item && item.id) || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120);
    var id = rawId || customCategoryId(title || label);
    if (!label || seen[id]) return;
    seen[id] = true;
    var explicitColorId = String((item && item.colorId) || '');
    var legacyColorId = item && item.color === 'orange' ? '6' : item && item.color === 'gray' ? '8' : 'default';
    var node = { id: id, label: label, colorId: SELECTABLE_COLOR_IDS.indexOf(explicitColorId) >= 0 ? explicitColorId : legacyColorId };
    var analysisCount = Math.max(0, Math.min(1000000, Math.floor(Number((item && item.analysisCount) || 0))));
    var analysisLastUsedAt = Math.max(0, Math.floor(Number((item && item.analysisLastUsedAt) || 0)));
    if (analysisCount) node.analysisCount = analysisCount;
    if (analysisLastUsedAt) node.analysisLastUsedAt = analysisLastUsedAt;
    var ownPath = title || prefix || path;
    var children = sanitizeProfileCategories(item && item.children, depth + 1, seen, ownPath);
    if (children.length) node.children = children;
    if (prefix && !title) node.prefix = prefix;
    if (title) node.title = title;
    else if (!children.length) node.title = prefix || path;
    result.push(node);
  });
  return result;
}

function getUserScheduleProfile() {
  return getStored('profile', { categories: [], sourceEventCount: 0, sourceCalendarId: null, analysisWindowStart: null, analysisWindowEnd: null, updatedAt: null });
}

function profileForSelectedCalendar(connection) {
  var profile = getUserScheduleProfile();
  if (Array.isArray(profile.categories) && profile.categories.length) profile = Object.assign({}, profile, { categories: sanitizeProfileCategories(profile.categories) });
  var calendarId = connection ? connection.calendar_id : config().calendarId;
  var matches = !profile.sourceCalendarId || profile.sourceCalendarId === calendarId;
  if (!matches) return Object.assign({}, profile, { categories: [], useDefaultCategories: true, sourceCalendarMatches: false });
  return Object.assign({}, profile, { useDefaultCategories: !(profile.categories || []).length, sourceCalendarMatches: true });
}

function runProfileAnalysis(connection) {
  var window = profileAnalysisWindow();
  var job = { connectionId: CONNECTION_ID, jobId: Utilities.getUuid(), status: 'processing', kind: 'refresh', calendarId: connection.calendar_id, windowStart: window.windowStart, windowEnd: window.windowEnd, error: null, createdAt: new Date().toISOString(), startedAt: new Date().toISOString(), completedAt: null };
  writeStored('profileJob', job);
  try {
    var events = loadHistoricalCalendarEvents(connection, window);
    var categories = profileFromCalendarEvents(events);
    if (config().calendarId !== connection.calendar_id) throw new Error('분석 중 선택한 캘린더가 바뀌었습니다. 다시 시도해 주세요.');
    writeStored('profile', { categories: categories, sourceEventCount: events.length, sourceCalendarId: connection.calendar_id, analysisWindowStart: window.windowStart, analysisWindowEnd: window.windowEnd, updatedAt: new Date().toISOString() });
    job.status = 'succeeded';
  } catch (error) {
    job.status = 'failed';
    job.error = conciseMutationError(error);
  }
  job.completedAt = new Date().toISOString();
  writeStored('profileJob', job);
  return job;
}

function normalizedDateCaption(value) {
  if (typeof value !== 'string') return null;
  var caption = value.replace(/[\u0000-\u001F\u007F]+/g, ' ').replace(/\s+/g, ' ').trim();
  return Array.from(caption).length <= 80 ? caption : null;
}

/* ───────────────────────── 화면용 조회 ───────────────────────── */

function loadCalendarView(connection, date) {
  if (!connection.calendar_id) throw calendarError('일정 기록 캘린더 연결을 다시 완료해 주세요.', 409);
  var calendarEvents = calendarEventsForDate(connection, date);
  var context = calendarColorContext(connection);
  var plannedDayAcknowledged = planAcknowledgementForOpenedView(connection.calendar_id, calendarEvents, date);
  return {
    date: date,
    calendarName: connection.calendar_name || SCHEDULE_CALENDAR_NAME,
    items: calendarItemsForDisplay(calendarEvents, context.defaultColor, context.palette, plannedDayAcknowledged),
    plannedDayAcknowledged: plannedDayAcknowledged,
    writable: true,
    defaultColor: context.defaultColor,
    calendarColors: calendarColorOptions(context.defaultColor, context.palette)
  };
}

function maybeSyncTravelHistory(connection) {
  var cache = CacheService.getScriptCache();
  if (cache.get('travelSynced')) return;
  cache.put('travelSynced', '1', 30 * 60);
  try { syncTravelHistoryLocations(connection); } catch (error) { console.error('이동 기록 동기화 실패: ' + error.message); }
}

function statusPayload() {
  var cfg = config();
  return {
    configured: true, authenticated: true, owner: true, connected: true, writable: true,
    calendarId: cfg.calendarId || null, calendarName: cfg.calendarName || null,
    autoExtendPastLessons: cfg.autoLesson !== false,
    dateCaption: String(cfg.dateCaption || ''),
    profileAnalysis: getStored('profileJob', null),
    ntfyTopic: cfg.ntfyTopic || null,
    onboarding: { state: 'ready', analysisStatus: 'ready', estimatedMinutes: 1 }
  };
}

/* ───────────────────────── '평소 이 시간' 추천 ───────────────────────── */

var USUAL_WEEKS = 4;

function kstWeekday(date) { return new Date(date + 'T12:00:00+09:00').getUTCDay(); }

function usualSuggestionsForDate(connection, date) {
  var cache = CacheService.getScriptCache();
  var cacheKey = 'usual:' + shortKey(connection.calendar_id) + ':' + date;
  var cached = cache.get(cacheKey);
  if (cached) { try { return JSON.parse(cached); } catch (error) { /* 다시 계산 */ } }
  var start = kstDate(new Date(new Date(date + 'T00:00:00+09:00').getTime() - USUAL_WEEKS * 7 * 24 * 60 * 60 * 1000));
  var events = [];
  var pageToken = null;
  do {
    var url = calendarUrl(connection.calendar_id, '/events') + '?' + queryString({
      timeMin: dateTimeAt(start, '00:00'), timeMax: dateTimeAt(date, '00:00'),
      singleEvents: 'true', orderBy: 'startTime', maxResults: '2500', pageToken: pageToken
    });
    var page = fetchJson(url, { headers: authHeaders() });
    Array.prototype.push.apply(events, page.items || []);
    pageToken = page.nextPageToken || null;
  } while (pageToken);
  var weekday = kstWeekday(date);
  var context = calendarColorContext(connection);
  var counts = {};
  events.forEach(function (event) {
    if (!(event.start && event.start.dateTime) || !(event.end && event.end.dateTime) || event.transparency === 'transparent' || isHiddenOvernightMemo(event)) return;
    var title = normalizedTitle(event.summary);
    if (!title) return;
    var startDay = kstDate(new Date(event.start.dateTime));
    var days = [startDay];
    var endDay = kstDate(new Date(new Date(event.end.dateTime).getTime() - 1));
    if (endDay !== startDay) days.push(endDay);
    days.forEach(function (day) {
      if (kstWeekday(day) !== weekday) return;
      var interval = eventIntervalForDate(event, day);
      if (!interval) return;
      for (var slot = Math.floor(interval.start / 30); slot * 30 < interval.end && slot < 48; slot += 1) {
        if (slot * 30 < interval.start) continue;
        var bucket = counts[slot] || (counts[slot] = {});
        var item = bucket[title] || (bucket[title] = { days: {}, colors: {} });
        item.days[day] = true;
        var colorId = event.colorId || 'default';
        item.colors[colorId] = (item.colors[colorId] || 0) + 1;
      }
    });
  });
  var slots = {};
  Object.keys(counts).forEach(function (slot) {
    var best = null;
    Object.keys(counts[slot]).forEach(function (title) {
      var item = counts[slot][title];
      var count = Object.keys(item.days).length;
      if (count < 2) return;
      if (!best || count > best.count) {
        var colorId = Object.keys(item.colors).sort(function (a, b) { return item.colors[b] - item.colors[a]; })[0];
        best = { title: title, count: count, colorId: colorId, color: colorId === 'default' ? context.defaultColor : ((context.palette[colorId] && context.palette[colorId].background) || context.defaultColor) };
      }
    });
    if (best) slots[slot] = best;
  });
  var result = { date: date, weeks: USUAL_WEEKS, slots: slots };
  try { cache.put(cacheKey, JSON.stringify(result), 6 * 60 * 60); } catch (error) { /* 캐시 실패 무시 */ }
  return result;
}

/* ───────────────────────── API 라우터 ───────────────────────── */

function respond(status, body) { return { status: status, body: body }; }

function routeRequest(method, path, query, body) {
  query = query || {};
  if (method === 'GET' && path === '/api/google/status') {
    getConnection();
    return respond(200, statusPayload());
  }
  if (method === 'GET' && (path === '/api/onboarding/profile' || path === '/api/settings/quick-categories')) {
    return respond(200, profileForSelectedCalendar(getConnection()));
  }
  if (method === 'POST' && path === '/api/onboarding/complete') return respond(200, { ok: true });
  if (method === 'PUT' && path === '/api/settings/quick-categories') {
    var activeJob = getStored('profileJob', null);
    if (activeJob && activeJob.status === 'processing' && Date.now() - new Date(activeJob.startedAt).getTime() < 6 * 60 * 1000) return respond(409, { error: '캘린더 패턴 분석이 끝난 뒤 빠른 등록을 수정해 주세요.' });
    var categories = sanitizeProfileCategories(body && body.categories);
    var connection = getConnection();
    mutateStored('profile', getUserScheduleProfile(), function (profile) {
      return Object.assign({}, profile, { categories: categories, sourceCalendarId: connection.calendar_id || profile.sourceCalendarId, updatedAt: new Date().toISOString() });
    });
    return respond(200, { ok: true, categories: categories });
  }
  if (method === 'GET' && path === '/api/settings/profile-analysis') return respond(200, { profileAnalysis: getStored('profileJob', null) });
  if (method === 'POST' && path === '/api/settings/profile-analysis') {
    var job = runProfileAnalysis(getConnection());
    return respond(202, { ok: true, profileAnalysis: job });
  }
  if (method === 'GET' && path === '/api/settings/calendars') {
    var current = getConnection();
    var calendars = listWritableScheduleCalendars();
    return respond(200, {
      calendarId: current.calendar_id, calendarName: current.calendar_name,
      calendars: calendars.map(function (calendar) { return { id: calendar.id, name: calendarDisplayName(calendar), primary: Boolean(calendar.primary) }; })
    });
  }
  if (method === 'POST' && path === '/api/settings/calendar') {
    var requested = typeof (body && body.calendarId) === 'string' ? body.calendarId.trim() : '';
    if (!requested || requested.length > 255) return respond(400, { error: '선택한 캘린더가 올바르지 않습니다.' });
    var selected = listWritableScheduleCalendars().filter(function (calendar) { return calendar.id === requested; })[0];
    if (!selected) return respond(400, { error: '선택한 캘린더에 일정 수정 권한이 없습니다.' });
    updateConfig({ calendarId: selected.id, calendarName: calendarDisplayName(selected) });
    return respond(200, { ok: true, calendarId: selected.id, calendarName: calendarDisplayName(selected) });
  }
  if (method === 'POST' && path === '/api/settings/auto-lesson-extension') {
    if (typeof (body && body.enabled) !== 'boolean') return respond(400, { error: '자동 수업 변경 설정값이 올바르지 않습니다.' });
    updateConfig({ autoLesson: body.enabled });
    return respond(200, { ok: true, autoExtendPastLessons: body.enabled });
  }
  if (method === 'PUT' && path === '/api/settings/date-caption') {
    var caption = normalizedDateCaption(body && body.dateCaption);
    if (caption === null) return respond(400, { error: '날짜 아래 문구는 80자 이내로 입력해 주세요.' });
    updateConfig({ dateCaption: caption });
    return respond(200, { ok: true, dateCaption: caption });
  }
  if (method === 'GET' && path === '/api/calendar/events') {
    var date = typeof query.date === 'string' ? query.date : kstDate();
    if (!isValidDate(date)) return respond(400, { error: '날짜 형식이 올바르지 않습니다.' });
    var eventConnection = getConnection();
    var view = loadCalendarView(eventConnection, date);
    maybeSyncTravelHistory(eventConnection);
    return respond(200, Object.assign({}, view, {
      quickCategoryUsage: getStored('qcu', {}),
      calendarCategoryUsage: getStored('ccu', {}),
      travelLocations: listTravelLocationHistory(),
      mutationSummary: getCalendarMutationSummary(),
      profile: profileForSelectedCalendar(eventConnection)
    }));
  }
  if (method === 'GET' && path === '/api/calendar/usual') {
    var usualDate = typeof query.date === 'string' ? query.date : '';
    if (!isValidDate(usualDate)) return respond(400, { error: '날짜 형식이 올바르지 않습니다.' });
    return respond(200, usualSuggestionsForDate(getConnection(), usualDate));
  }
  if (method === 'GET' && path === '/api/calendar/comparison') {
    var comparisonDate = typeof query.date === 'string' ? query.date : '';
    var now = new Date();
    var today = kstDate(now);
    if (!isValidDate(comparisonDate) || comparisonDate > today) return respond(400, { error: '오늘과 과거 날짜만 비교할 수 있습니다.' });
    if (comparisonDate === today && now.getTime() < new Date(dateTimeAt(today, '10:00')).getTime()) return respond(400, { error: '오늘 비교는 오전 10시 이후에 볼 수 있습니다.' });
    var comparisonConnection = getConnection();
    var snapshot = getMorningPlanSnapshot(comparisonConnection.calendar_id, comparisonDate);
    var actual = loadCalendarView(comparisonConnection, comparisonDate);
    return respond(200, {
      date: comparisonDate,
      calendarName: comparisonConnection.calendar_name || SCHEDULE_CALENDAR_NAME,
      plan: { items: (snapshot && snapshot.items) || [], capturedAt: (snapshot && snapshot.capturedAt) || null },
      actual: { items: actual.items }
    });
  }
  if (method === 'POST' && path === '/api/calendar/resolve') {
    var command = body;
    if (!commandIsValid(command)) return respond(400, { error: '일정 입력값이 올바르지 않습니다.' });
    var resolveConnection = getConnection();
    var queued = Object.assign({}, command, { calendarId: resolveConnection.calendar_id, title: command.title.trim(), queueRebase: true });
    var record = { jobId: Utilities.getUuid(), status: 'processing', title: queued.title, error: null, createdAt: new Date().toISOString(), completedAt: null };
    try {
      applyCalendarMutation(queued);
      record.status = 'succeeded';
    } catch (error) {
      record.status = 'failed';
      record.error = error.status === 412 ? '다른 기기에서 일정이 바뀌었습니다. 새로고침 후 다시 시도해 주세요.' : conciseMutationError(error);
    }
    record.completedAt = new Date().toISOString();
    recordJob(record);
    return respond(202, Object.assign({ ok: true }, publicJob(record)));
  }
  if (method === 'GET' && path === '/api/calendar/jobs') {
    var ids = String(query.ids || '').split(',').filter(Boolean).slice(0, 40);
    var jobs = getStored('jobs', []).filter(function (item) { return ids.indexOf(item.jobId) >= 0; }).map(publicJob);
    return respond(200, { jobs: jobs });
  }
  if (method === 'GET' && path.indexOf('/api/calendar/jobs/') === 0) {
    var jobId = path.slice('/api/calendar/jobs/'.length);
    var found = getStored('jobs', []).filter(function (item) { return item.jobId === jobId; })[0];
    return found ? respond(200, publicJob(found)) : respond(404, { error: '일정 작업을 찾지 못했습니다.' });
  }
  if (method === 'POST' && path === '/api/admin/import') return respond(200, Object.assign({ ok: true }, importMigration(body)));
  if (method === 'GET' && path === '/health') return respond(200, { ok: true });
  return respond(404, { error: '요청을 찾을 수 없습니다.' });
}

function safeEqual(left, right) {
  left = String(left || '');
  right = String(right || '');
  if (!left || left.length !== right.length) return false;
  var difference = 0;
  for (var index = 0; index < left.length; index += 1) difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  return difference === 0;
}

function handleApi(payload) {
  var expected = props().getProperty('ACCESS_KEY');
  if (!expected || !safeEqual(payload && payload.key, expected)) {
    Utilities.sleep(400);
    return respond(401, { error: '연결 키가 맞지 않습니다. 설정에서 다시 연결해 주세요.', code: 'bad_key' });
  }
  var method = String(payload.method || 'GET').toUpperCase();
  var path = String(payload.path || '');
  try {
    return routeRequest(method, path, payload.query || {}, payload.body || null);
  } catch (error) {
    console.error(method + ' ' + path + ' 실패: ' + (error && error.stack || error));
    var status = Number(error && error.status) || 500;
    return respond(status >= 400 && status < 600 ? status : 500, { error: (error && error.message) || '요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.' });
  }
}

function doPost(event) {
  var payload = {};
  try { payload = JSON.parse((event && event.postData && event.postData.contents) || '{}'); } catch (error) { payload = {}; }
  var result = handleApi(payload);
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return ContentService.createTextOutput(JSON.stringify({ ok: true, app: 'time' })).setMimeType(ContentService.MimeType.JSON);
}

/* ───────────────────────── 설치·관리 ───────────────────────── */

/** 호출하지 않는 함수입니다. Apps Script가 캘린더 권한을 요청하도록 남겨 둡니다. */
function calendarPermissionHint_() {
  return CalendarApp.getDefaultCalendar();
}

function randomToken(length) {
  var alphabet = 'abcdefghijkmnopqrstuvwxyz23456789';
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_512, Utilities.getUuid() + Utilities.getUuid() + Date.now(), Utilities.Charset.UTF_8);
  var text = '';
  for (var index = 0; index < length; index += 1) text += alphabet.charAt(((bytes[index % bytes.length] + 256) % 256 + index * 7) % alphabet.length);
  return text;
}

/**
 * 처음 한 번 실행하세요. (웹 앱 배포 후)
 * - 접속 키와 ntfy 알림 주소를 만들고
 * - 3분마다 도는 감시 작업을 등록하고
 * - 휴대폰·PC에서 열 연결 링크를 로그에 보여 줍니다.
 */
function setup() {
  var store = props();
  if (!store.getProperty('ACCESS_KEY')) store.setProperty('ACCESS_KEY', randomToken(16) + '-' + randomToken(16));
  var cfg = config();
  if (!cfg.ntfyTopic) cfg = updateConfig({ ntfyTopic: 'time-' + randomToken(20) });
  var connection = getConnection();
  ScriptApp.getProjectTriggers().forEach(function (trigger) {
    if (trigger.getHandlerFunction() === 'gapWatch') ScriptApp.deleteTrigger(trigger);
  });
  ScriptApp.newTrigger('gapWatch').timeBased().everyMinutes(1).create();
  var serviceUrl = ScriptApp.getService().getUrl();
  console.log('캘린더: ' + connection.calendar_name);
  console.log('ntfy 알림 주소: ' + NTFY_SERVER + '/' + config().ntfyTopic);
  if (!serviceUrl) {
    console.log('웹 앱 배포를 먼저 한 뒤 setup을 다시 실행해 주세요.');
    return;
  }
  console.log('아래 연결 링크를 휴대폰·PC에서 한 번 열어 주세요 (다른 사람에게 보내지 마세요):');
  console.log(connectionLink());
}

function connectionLink() {
  var serviceUrl = ScriptApp.getService().getUrl();
  return SITE_URL + '#u=' + encodeURIComponent(serviceUrl) + '&k=' + encodeURIComponent(props().getProperty('ACCESS_KEY'));
}

/** 접속 키를 새로 만듭니다. 이전 연결 링크는 더 이상 쓸 수 없습니다. */
function resetAccessKey() {
  props().setProperty('ACCESS_KEY', randomToken(16) + '-' + randomToken(16));
  console.log(connectionLink());
}

/** 마누스에서 옮겨 온 데이터를 넣습니다. (화면에서 /api/admin/import로 호출) */
function importMigration(data) {
  if (typeof data === 'string') data = JSON.parse(data);
  if (!data || typeof data !== 'object') throw new Error('가져올 데이터가 없습니다.');
  var connection = getConnection();
  if (data.profile && Array.isArray(data.profile.categories)) {
    writeStored('profile', {
      categories: sanitizeProfileCategories(data.profile.categories),
      sourceEventCount: Number(data.profile.sourceEventCount || 0),
      sourceCalendarId: connection.calendar_id,
      analysisWindowStart: data.profile.analysisWindowStart || null,
      analysisWindowEnd: data.profile.analysisWindowEnd || null,
      updatedAt: new Date().toISOString()
    });
  }
  if (data.quickCategoryUsage) writeStored('qcu', data.quickCategoryUsage);
  if (data.calendarCategoryUsage) writeStored('ccu', data.calendarCategoryUsage);
  var patch = {};
  if (typeof data.dateCaption === 'string') patch.dateCaption = data.dateCaption;
  if (typeof data.autoExtendPastLessons === 'boolean') patch.autoLesson = data.autoExtendPastLessons;
  if (Object.keys(patch).length) updateConfig(patch);
  var snapshots = 0;
  (data.snapshots || []).forEach(function (snapshot) {
    if (!snapshot || !snapshot.date || !Array.isArray(snapshot.items) || !snapshot.items.length) return;
    var key = snapshotKey(connection.calendar_id, snapshot.date);
    writeStored(key, { date: snapshot.date, calendarId: connection.calendar_id, items: snapshot.items, capturedAt: snapshot.capturedAt || null });
    snapshots += 1;
  });
  (data.acknowledgedDates || []).forEach(function (date) { acknowledgePlannedDay(date, connection.calendar_id); });
  console.log('가져오기 완료: 빠른 등록 ' + ((data.profile && data.profile.categories && data.profile.categories.length) || 0) + '개, 10시 계획 ' + snapshots + '일');
  return { snapshots: snapshots };
}
