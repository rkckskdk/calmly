const SLOT_MINUTES = 30;
const SLOT_COUNT = 48;
const ROW_HEIGHT = 43.4;
const DAY_HEIGHT = SLOT_COUNT * ROW_HEIGHT;
const TIMELINE_EDGE_THRESHOLD = 6;
const KST_OFFSET = '+09:00';
const EVENT_DRAG_HOLD_MS = 500;
const EVENT_SCROLL_THRESHOLD = 8;
const EVENT_DRAG_EDGE_SCROLL_ZONE = 56;
const EVENT_DRAG_EDGE_SCROLL_STEP = 18;
const TIMELINE_FLING_MIN_VELOCITY = 0.12;
const TIMELINE_FLING_FRICTION = 0.9;
const CALENDAR_MUTATION_POLL_MS = 900;
const CALENDAR_MUTATION_QUIET_MS = 800;

const connectButton = document.querySelector('#connect-button');
const connectionPanel = document.querySelector('#connection-panel');
const comparisonButton = document.querySelector('#comparison-button');
const comparisonScreen = document.querySelector('#comparison-screen');
const comparisonBackButton = document.querySelector('#comparison-back');
const comparisonDateLabel = document.querySelector('#comparison-date-label');
const comparisonAxis = document.querySelector('#comparison-axis');
const comparisonColumns = document.querySelector('#comparison-columns');
const comparisonPlanCanvas = document.querySelector('#comparison-plan-canvas');
const comparisonActualCanvas = document.querySelector('#comparison-actual-canvas');
const comparisonPlanAllDay = document.querySelector('#comparison-plan-all-day');
const comparisonActualAllDay = document.querySelector('#comparison-actual-all-day');
const googleConnectButton = document.querySelector('#google-connect');
const googleDisconnectButton = document.querySelector('#google-disconnect');
const calendarSelector = document.querySelector('#calendar-selector');
const calendarSelectorToggle = document.querySelector('#calendar-selector-toggle');
const calendarSelectedName = document.querySelector('#calendar-selected-name');
const calendarSelectorList = document.querySelector('#calendar-selector-list');
const calendarPatternAnalysisButton = document.querySelector('#calendar-pattern-analysis');
const notificationButton = connectButton;
const notificationPanel = connectionPanel;
const recordStatus = document.querySelector('#record-status');
const notificationUnreadDot = document.querySelector('#notification-unread-dot');
const dateLabel = document.querySelector('#date-label');
const dateCaption = document.querySelector('#date-caption');
const headerStatus = document.querySelector('#header-status');
const allDayRow = document.querySelector('#all-day-row');
const timelineScroll = document.querySelector('#timeline-scroll');
const timeAxis = document.querySelector('#time-axis');
const scheduleGrid = document.querySelector('#schedule-grid');
const timelineCanvas = document.querySelector('#timeline-canvas');
const eventLayer = document.querySelector('#event-layer');
const missingLayer = document.querySelector('#missing-layer');
const selectionLayer = document.querySelector('#selection-layer');
const dayDividerLayer = document.querySelector('#day-divider-layer');
const nowLine = document.querySelector('#now-line');
const pickerDrawer = document.querySelector('#picker-drawer');
const pickerTime = document.querySelector('#picker-time');
const eventTitleEditButton = document.querySelector('#event-title-edit');
const pickerContent = document.querySelector('#picker-content');
const drawerScrim = document.querySelector('#drawer-scrim');
const appMessage = document.querySelector('#app-message');
const autoLessonExtensionSetting = document.querySelector('#auto-lesson-extension-setting');
const autoLessonExtensionToggle = document.querySelector('#auto-lesson-extension');
const notificationTestSetting = document.querySelector('#notification-test-setting');
const notificationTestStatus = document.querySelector('#notification-test-status');
const notificationTestButton = document.querySelector('#notification-test');
const dateCaptionSetting = document.querySelector('#date-caption-setting');
const dateCaptionInput = document.querySelector('#date-caption-input');
const dateCaptionSave = document.querySelector('#date-caption-save');
const onboarding = document.querySelector('#onboarding');
const quickCategoryEditButton = document.querySelector('#quick-category-edit');

const scheduleColors = {
  gray: '#616161',
  orange: '#f4511e'
};
const categoryColorOrder = ['default', 'orange', 'gray'];

const defaultCategories = [
  {
    id: 'work', label: '업무', prefix: '업무', color: 'default', children: [
      {
        id: 'vaconn', label: '바컨', prefix: '업무 / 바컨', color: 'default', children: [
          { id: 'daily', label: '데일리', title: '업무 / 바컨 / 데일리', color: 'default' },
          {
            id: 'blog', label: '블로그', prefix: '업무 / 바컨 / 블로그', color: 'default', children: [
              { id: 'blog-plan', label: '기획', title: '업무 / 바컨 / 블로그 / 기획', color: 'default' },
              { id: 'blog-draft', label: '초안', title: '업무 / 바컨 / 블로그 / 초안', color: 'default' },
              { id: 'blog-write', label: '작성', title: '업무 / 바컨 / 블로그 / 작성', color: 'default' },
              { id: 'blog-upload', label: '업로드', title: '업무 / 바컨 / 블로그 / 업로드', color: 'default' }
            ]
          },
          { id: 'closing-clean', label: '마감 청소', title: '업무 / 바컨 / 마감 청소', color: 'default' },
          {
            id: 'customer', label: '고객님', prefix: '업무 / 바컨 / 고객님', color: 'default', children: [
              { id: 'customer-message', label: '메세지', title: '업무 / 바컨 / 고객님 메세지', color: 'default' },
              { id: 'customer-curriculum', label: '커리큘럼', title: '업무 / 바컨 / 고객님 / 커리큘럼', color: 'default' },
              { id: 'customer-before-after', label: '체형 비포애프터', title: '업무 / 바컨 / 고객님 / 체형 비포애프터', color: 'default' },
              { id: 'customer-massage-ball', label: '마사지볼', title: '업무 / 바컨 / 고객님 / 마사지볼', color: 'default' },
              { id: 'customer-gift', label: '선물', title: '업무 / 바컨 / 고객님 / 선물', color: 'default' },
              { id: 'customer-share', label: '공유용', title: '업무 / 바컨 / 고객님 / 공유용', color: 'default' },
              { id: 'customer-guestbook', label: '방명록', title: '업무 / 바컨 / 고객님 / 방명록', color: 'default' },
              { id: 'customer-refund', label: '환불', title: '업무 / 바컨 / 고객님 / 환불', color: 'default' },
              { id: 'customer-consultation', label: '상담', title: '업무 / 바컨 / 고객님 / 상담', color: 'default' },
              { id: 'customer-review', label: '리뷰 답변', title: '업무 / 바컨 / 고객님 / 리뷰 답변', color: 'default' },
              { id: 'customer-direction', label: '수업 방향', title: '업무 / 바컨 / 고객님 / 수업 방향 설정', color: 'default' },
              { id: 'customer-training', label: '운동 티칭', title: '업무 / 바컨 / 고객님 / 운동 티칭', color: 'default' }
            ]
          },
          { id: 'diet-feedback', label: '식단 피드백·답장', title: '업무 / 바컨 / 식단 피드백, 답장', color: 'default' },
          { id: 'admin', label: '행정', prefix: '업무 / 바컨 / 행정', color: 'default' },
          {
            id: 'class-schedule', label: '수업 일정', prefix: '업무 / 바컨 / 수업 일정', color: 'default', children: [
              { id: 'next-week-adjust', label: '다음주 조율', title: '업무 / 바컨 / 수업 일정 / 다음주 조율', color: 'default' },
              { id: 'next-week-contact', label: '다음주 연락', title: '업무 / 바컨 / 수업 일정 / 다음주 연락', color: 'default' }
            ]
          },
          { id: 'today-class-prep', label: '오늘 수업 준비', title: '업무 / 바컨 / 오늘 수업 준비', color: 'default' },
          { id: 'locker', label: '사물함 정리', title: '업무 / 바컨 / 사물함 정리', color: 'default' },
          { id: 'month-close', label: '월말결산', title: '업무 / 바컨 / 월말결산', color: 'default' }
        ]
      }
    ]
  },
  {
    id: 'meeting', label: '미팅', prefix: '미팅', color: 'default', children: [
      { id: 'meeting-general', label: '미팅', title: '미팅', color: 'default' },
      { id: 'meeting-kim', label: '김원태', title: '미팅 / 김원태', color: 'default' },
      { id: 'meeting-ryu', label: '류도현', title: '미팅 / 류도현', color: 'default' }
    ]
  },
  {
    id: 'conversation', label: '대화', prefix: '대화', color: 'default', children: [
      { id: 'conversation-general', label: '대화', title: '대화', color: 'default' },
      { id: 'conversation-kim', label: '김원태', title: '대화 / 김원태', color: 'default' }
    ]
  },
  {
    id: 'call', label: '전화', prefix: '전화', color: 'default', children: [
      { id: 'call-general', label: '전화', title: '전화', color: 'default' },
      { id: 'call-lee', label: '이기윤', title: '전화 / 이기윤', color: 'default' },
      { id: 'call-lim', label: '임채윤', title: '전화 / 임채윤', color: 'default' }
    ]
  },
  { id: 'move', label: '이동', prefix: '이동', color: 'gray' },
  {
    id: 'personal', label: '개인 업무', prefix: '개인 업무', color: 'default', children: [
      { id: 'personal-general', label: '개인 업무', title: '개인 업무', color: 'default' }
    ]
  },
  { id: 'rest', label: '휴식', title: '휴식', color: 'gray' },
  {
    id: 'study', label: '공부', prefix: '공부', color: 'default', children: [
      { id: 'study-write', label: '운동 / 글 1개', title: '공부 / 운동 / 글 1개', color: 'default' },
      { id: 'study-video', label: '운동 영상 시청', title: '공부 / 운동 영상 시청', color: 'default' }
    ]
  },
  {
    id: 'date', label: '데이트', prefix: '데이트', color: 'orange', children: [
      { id: 'date-general', label: '데이트', title: '데이트', color: 'orange' },
      { id: 'date-kim', label: '김다운', title: '데이트 / 김다운', color: 'orange' }
    ]
  },
  { id: 'salon', label: '미용실', title: '미용실', color: 'orange' },
  { id: 'walk', label: '산책', title: '산책', color: 'orange' },
  { id: 'reading', label: '독서', title: '독서', color: 'orange' },
  { id: 'running', label: '러닝', title: '러닝', color: 'orange' },
  { id: 'pickup', label: '픽업', title: '픽업', color: 'orange' },
  { id: 'wash', label: '세면', title: '세면', color: 'gray' },
  { id: 'commute', label: '출근', title: '출근', color: 'gray' },
  { id: 'bedtime', label: '취침 준비', title: '취침 준비', color: 'gray' },
  { id: 'weights', label: '웨이트 운동', title: '웨이트 운동', color: 'orange' },
  { id: 'sleep', label: '잠', title: '잠', color: 'gray' },
  { id: 'meal', label: '식사', title: '식사', color: 'gray' }
];

const state = {
  date: dateKey(new Date()),
  status: null,
  profile: null,
  view: null,
  timelineDates: [],
  timelineViews: new Map(),
  selection: null,
  category: null,
  pendingTitle: null,
  pendingCategoryId: null,
  pendingColorId: undefined,
  pendingTravel: null,
  travelOrigin: null,
  conflictEvent: null,
  eventTarget: null,
  eventAction: null,
  durationMinutes: null,
  futureWarning: null,
  futureAcknowledged: false,
  moveMode: null,
  quickCategoryEditing: false,
  quickCategoryEditTarget: null,
  quickCategoryDeleteTarget: null,
  quickCategoryEditScopeId: null,
  connectionOutcome: null,
  calendarOptions: null,
  calendarSelectorLoading: false,
  calendarSelectorChanging: false,
  comparisonDate: null
};
let eventDragState = null;
let suppressEventClickUntil = 0;
let suppressGridClickUntil = 0;
let lastResolvePayload = null;
let slotDragState = null;
const SLOT_DRAG_HOLD_MS = 320;
let timelineMomentumFrame = null;
const queuedCalendarMutationJobs = new Map();
const pendingDeletedEventIds = new Map();
const pendingTimelineSnapshots = new Map();
let calendarMutationReviewTimer = null;
let calendarMutationReviewRunning = false;
let calendarMutationLastInputAt = 0;
let calendarMutationReviewGeneration = 0;
let calendarMutationSubmissionCount = 0;
let calendarMutationReconciliationNeeded = false;
let calendarMutationCompletedCount = 0;
let calendarMutationFailureDetails = [];
let timelineLoadGeneration = 0;
let timelineBoundaryLoading = false;
let timelineScrollFrame = null;
let timelineInteractionGeneration = 0;
let timelineScrollGeneration = 0;
let profileLoadGeneration = 0;
let timelineBoundaryUserGesture = false;
let timelineLastScrollTop = 0;
let timelineUserScrollDirection = 0;
let dateSwipeState = null;
let suppressDateLabelClickUntil = 0;
let profileAnalysisPollTimer = null;
let handledProfileAnalysisJobId = null;
let notificationTestMessage = '';
let comparisonLoadGeneration = 0;
let comparisonSwipeState = null;
let suppressComparisonDateClickUntil = 0;

function currentCategories() {
  if (state.profile && Array.isArray(state.profile.categories) &&
      (state.profile.categories.length || state.profile.useDefaultCategories === false)) return state.profile.categories;
  return defaultCategories;
}

function categoryColorId(category) {
  if (typeof category?.colorId === 'string') return category.colorId;
  if (category?.color === 'orange') return '6';
  if (category?.color === 'gray') return '8';
  return 'default';
}

function isGrayQuickCategory(category) {
  return categoryColorId(category) === '8';
}

function dateKey(value) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(value);
  const indexed = Object.fromEntries(parts.filter((part) => part.type !== 'literal').map((part) => [part.type, part.value]));
  return `${indexed.year}-${indexed.month}-${indexed.day}`;
}

function shiftDate(date, amount) {
  return dateKey(new Date(new Date(`${date}T12:00:00${KST_OFFSET}`).getTime() + amount * 24 * 60 * 60 * 1000));
}

function initialTimelineDates(date = state.date) {
  return [date];
}

function normalizedTimelineDates(dates, fallbackDate = state.date) {
  const values = Array.isArray(dates) ? dates : [];
  const uniqueDates = [...new Set(values.filter((date) => /^\d{4}-\d{2}-\d{2}$/.test(date)))];
  return uniqueDates.length ? uniqueDates : initialTimelineDates(fallbackDate);
}

function timelineDayIndex(date) {
  return state.timelineDates.indexOf(date);
}

function timelineView(date = state.date) {
  return state.timelineViews.get(date) || null;
}

// 잠과 겹치는 주황·빨강·노랑 일정은 메모라서 화면에서 숨긴다(캘린더에는 그대로 있다).
const MEMO_COLOR_IDS = new Set(['4', '5', '6', '11']);
function hideSleepMemos(view) {
  if (!view?.items?.length) return view;
  const sleeps = view.items.filter((item) => !item.isAllDay && /^잠(\s|\/|$)/.test(item.title || ''));
  if (!sleeps.length) return view;
  const items = view.items.filter((item) => {
    if (item.isAllDay || !MEMO_COLOR_IDS.has(String(item.colorId))) return true;
    const start = new Date(item.start).getTime();
    const end = new Date(item.end).getTime();
    return !sleeps.some((sleep) => new Date(sleep.start).getTime() < end && new Date(sleep.end).getTime() > start);
  });
  return items.length === view.items.length ? view : { ...view, items };
}

function focusTimelineDate(date) {
  state.date = date;
  state.view = timelineView(date);
  renderHeader();
  renderCurrentUnrecordedHeader();
  renderAllDayEvents(state.view?.items ?? []);
  renderRecordStatus();
}

function markTimelineInteraction() {
  timelineInteractionGeneration += 1;
}

function resetTimelineBoundaryIntent() {
  timelineBoundaryUserGesture = false;
  timelineUserScrollDirection = 0;
  timelineLastScrollTop = timelineScroll.scrollTop;
}

function setProgrammaticTimelineScroll(position) {
  resetTimelineBoundaryIntent();
  timelineScroll.scrollTop = Math.max(0, position);
  timelineLastScrollTop = timelineScroll.scrollTop;
}

function pendingDeletedIdsForDate(date) {
  if (!pendingDeletedEventIds.has(date)) pendingDeletedEventIds.set(date, new Set());
  return pendingDeletedEventIds.get(date);
}

function capturePendingTimelineChanges(date, view = timelineView(date)) {
  if (!view) return;
  const pendingEvents = view.items.filter((event) => event.pending).map((event) => ({ ...event }));
  const deletedIds = [...(pendingDeletedEventIds.get(date) || [])];
  if (!pendingEvents.length && !deletedIds.length) {
    pendingTimelineSnapshots.delete(date);
    return;
  }
  pendingTimelineSnapshots.set(date, { pendingEvents, deletedIds });
}

function mergePendingTimelineChanges(date, freshView, priorView) {
  if (!freshView) return freshView;
  const snapshot = pendingTimelineSnapshots.get(date);
  const deletedIds = pendingDeletedEventIds.get(date);
  const pendingEvents = snapshot?.pendingEvents || priorView?.items.filter((event) => event.pending).map((event) => ({ ...event })) || [];
  const snapshotDeletedIds = snapshot?.deletedIds || [];
  const mergedDeletedIds = new Set([...(deletedIds || []), ...snapshotDeletedIds]);
  if (!pendingEvents.length && !mergedDeletedIds.size) return freshView;

  freshView.items = freshView.items.filter((event) => !mergedDeletedIds.has(event.id));
  for (const pendingEvent of pendingEvents) {
    const index = freshView.items.findIndex((event) => event.id === pendingEvent.id);
    if (index >= 0) freshView.items[index] = pendingEvent;
    else freshView.items.push(pendingEvent);
  }
  freshView.mutationSummary = {
    ...(freshView.mutationSummary || {}),
    pending: Math.max(Number(freshView.mutationSummary?.pending || 0), pendingEvents.length + mergedDeletedIds.size)
  };
  return freshView;
}

function clearPendingTimelineChanges() {
  pendingDeletedEventIds.clear();
  pendingTimelineSnapshots.clear();
}

function dateLabelText(date) {
  const value = new Date(`${date}T12:00:00${KST_OFFSET}`);
  const parts = new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul', month: 'numeric', day: 'numeric', weekday: 'short'
  }).formatToParts(value);
  const indexed = Object.fromEntries(parts.filter((part) => part.type !== 'literal').map((part) => [part.type, part.value]));
  return `${indexed.month}/${indexed.day} ${indexed.weekday.replace(/[()]/g, '')}`;
}

function timeForSlot(index) {
  const minutes = index * SLOT_MINUTES;
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

function timeRangeForSlot(index) {
  return `${timeForSlot(index)}–${timeForSlot(index + 1)}`;
}

function dateTimeAt(date, time) {
  return `${date}T${time}:00${KST_OFFSET}`;
}

function dateTimeToMinutes(date, dateTime) {
  return Math.round((new Date(dateTime).getTime() - new Date(dateTimeAt(date, '00:00')).getTime()) / 60000);
}

function isToday(date = state.date) {
  return date === dateKey(new Date());
}

function minutesNow(date = state.date) {
  const now = new Date();
  return Math.max(0, Math.min(24 * 60, dateTimeToMinutes(date, dateTimeString(now))));
}

function scrollToCurrentTime() {
  const today = dateKey(new Date());
  const dayIndex = timelineDayIndex(today);
  if (dayIndex < 0) return;
  const applyScroll = () => {
    const position = Math.max(0, dayIndex * DAY_HEIGHT + (minutesNow(today) / SLOT_MINUTES * ROW_HEIGHT) - timelineScroll.clientHeight * 0.36);
    const priorBehavior = timelineScroll.style.scrollBehavior;
    timelineScroll.style.scrollBehavior = 'auto';
    setProgrammaticTimelineScroll(position);
    timelineScroll.style.scrollBehavior = priorBehavior;
  };
  requestAnimationFrame(() => {
    applyScroll();
    window.setTimeout(applyScroll, 120);
    window.setTimeout(applyScroll, 420);
  });
}

function scrollToFocusedDate() {
  const dayIndex = timelineDayIndex(state.date);
  if (dayIndex < 0) return;
  const minuteOffset = isToday(state.date) ? minutesNow(state.date) / SLOT_MINUTES * ROW_HEIGHT : 0;
  const position = Math.max(0, dayIndex * DAY_HEIGHT + minuteOffset - (isToday(state.date) ? timelineScroll.clientHeight * 0.36 : 0));
  setProgrammaticTimelineScroll(position);
}

function dateTimeString(value) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
  }).formatToParts(value);
  const indexed = Object.fromEntries(parts.filter((part) => part.type !== 'literal').map((part) => [part.type, part.value]));
  return `${indexed.year}-${indexed.month}-${indexed.day}T${indexed.hour}:${indexed.minute}:${indexed.second}${KST_OFFSET}`;
}

function setAppMessage(message, kind = 'info') {
  if (!message) {
    appMessage.hidden = true;
    return;
  }
  appMessage.classList.remove('has-action');
  appMessage.textContent = message;
  appMessage.dataset.kind = kind;
  appMessage.hidden = false;
  window.clearTimeout(setAppMessage.timeout);
  setAppMessage.timeout = window.setTimeout(() => {
    appMessage.hidden = true;
  }, 5000);
}

// GitHub 버전: 서버 대신 내 구글 계정의 Apps Script로 요청을 보낸다.
const DEFAULT_API_URL = 'https://script.google.com/macros/s/AKfycbzMNM4K7ZLZHVldD_OEcL279OOMonyquk39_3EtpoVtZVx-GemwErk_bWqlb_1X6qRD/exec';
const API_CONNECTION_KEY = 'time-apps-script-connection';
let calendarMutationRequestChain = Promise.resolve();

function apiConnection() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(API_CONNECTION_KEY) || 'null');
    if (!saved?.key) return null;
    const url = DEFAULT_API_URL.startsWith('https://') ? DEFAULT_API_URL : saved.url;
    return url ? { url, key: saved.key } : null;
  } catch {
    return null;
  }
}

function saveApiConnection(value) {
  const text = String(value || '').trim();
  let key = text;
  let url = '';
  const hashIndex = text.indexOf('#');
  const fragment = hashIndex >= 0 ? text.slice(hashIndex + 1) : (text.includes('k=') ? text : '');
  if (fragment) {
    const params = new URLSearchParams(fragment);
    key = params.get('k') || '';
    url = params.get('u') || '';
  }
  if (!/^[a-z0-9-]{16,80}$/i.test(key)) throw new Error('연결 링크가 올바르지 않습니다.');
  if (url && !/^https:\/\/script\.google\.com\//.test(url)) throw new Error('연결 링크의 주소가 올바르지 않습니다.');
  window.localStorage.setItem(API_CONNECTION_KEY, JSON.stringify({ key, ...(url ? { url } : {}) }));
}

function captureConnectionFromLocation() {
  if (!window.location.hash.includes('k=')) return;
  try {
    saveApiConnection(window.location.href);
    setAppMessage('이 기기를 연결했어요.');
  } catch (error) {
    setAppMessage(error.message, 'error');
  }
  window.history.replaceState({}, '', window.location.pathname + window.location.search);
}

async function sendApiRequest(connection, payload) {
  let response;
  try {
    response = await fetch(connection.url, { method: 'POST', body: JSON.stringify({ key: connection.key, ...payload }), redirect: 'follow' });
  } catch {
    const error = new Error('연결 서버에 닿지 못했습니다. 인터넷 연결을 확인해 주세요.');
    error.status = 503;
    throw error;
  }
  const text = await response.text();
  let result;
  try {
    result = JSON.parse(text);
  } catch {
    const error = new Error('연결 서버 응답을 읽지 못했습니다. 잠시 후 다시 시도해 주세요.');
    error.status = 502;
    throw error;
  }
  const status = Number(result?.status || 500);
  if (status >= 400) {
    const error = new Error(result?.body?.error || '요청을 처리하지 못했습니다.');
    error.status = status;
    error.code = result?.body?.code || null;
    throw error;
  }
  return result?.body ?? null;
}

async function request(url, options = {}) {
  const target = new URL(url, window.location.href);
  const path = target.pathname.replace(/^.*?(\/api\/)/, '/api/');
  const connection = apiConnection();
  if (!connection) {
    if (path === '/api/google/status') return { configured: true, authenticated: false, owner: false, connected: false, writable: false, onboarding: { state: 'setup' } };
    const error = new Error('이 기기를 먼저 연결해 주세요.');
    error.status = 401;
    throw error;
  }
  const payload = {
    method: (options.method || 'GET').toUpperCase(),
    path,
    query: Object.fromEntries(target.searchParams),
    body: options.body ? JSON.parse(options.body) : null
  };
  if (path === '/api/calendar/resolve') {
    // 일정 변경은 보낸 순서대로 하나씩 처리한다.
    const run = calendarMutationRequestChain.then(() => sendApiRequest(connection, payload));
    calendarMutationRequestChain = run.catch(() => undefined);
    return run;
  }
  try {
    return await sendApiRequest(connection, payload);
  } catch (error) {
    if (error.code === 'bad_key') {
      window.localStorage.removeItem(API_CONNECTION_KEY);
      window.setTimeout(() => void refreshConnectionState(), 0);
    }
    throw error;
  }
}

function requiresCalendarReconnect(error) {
  return error?.code === 'calendar_reconnect_required' || /token has been expired or revoked|invalid_grant|invalid credentials|Google Calendar 연결이 만료/i.test(String(error?.message || ''));
}

function showCalendarReconnectRecovery(error) {
  state.status = { ...(state.status || {}), connected: true, writable: false, calendarReconnectRequired: true };
  renderConnectionState();
  setPanelState(connectionPanel, connectButton, true);
  headerStatus.textContent = 'Google 다시 연결 필요';
  const outcomeMessage = connectionOutcomeMessage(state.connectionOutcome);
  setAppMessage(outcomeMessage || error?.message || 'Google Calendar 연결이 만료되었습니다. 설정에서 Google 다시 연결을 눌러 주세요.', 'error');
}

const readFailureStorageKey = 'time-read-calendar-failure-jobs';

function recentMutationFailures() {
  const failures = state.view?.mutationSummary?.recentFailures;
  return Array.isArray(failures) ? failures.filter((item) => item?.jobId) : [];
}

function readFailureJobIds() {
  try {
    const stored = JSON.parse(window.localStorage.getItem(readFailureStorageKey) || '[]');
    return new Set(Array.isArray(stored) ? stored.filter((value) => typeof value === 'string') : []);
  } catch {
    return new Set();
  }
}

function saveReadFailureJobIds(ids) {
  try {
    window.localStorage.setItem(readFailureStorageKey, JSON.stringify([...ids].slice(-80)));
  } catch {
    // 알림 읽음 표시는 브라우저 저장소를 사용할 수 있을 때만 유지한다.
  }
}

function unreadMutationFailures() {
  const readIds = readFailureJobIds();
  return recentMutationFailures().filter((failure) => !readIds.has(failure.jobId));
}

function updateNotificationUnreadIndicator() {
  const unreadCount = unreadMutationFailures().length;
  if (notificationUnreadDot) notificationUnreadDot.hidden = unreadCount === 0;
  notificationButton.setAttribute('aria-label', unreadCount ? `설정, 읽지 않은 알림 ${unreadCount}건` : '설정');
}

function markMutationFailuresRead() {
  const readIds = readFailureJobIds();
  for (const failure of recentMutationFailures()) readIds.add(failure.jobId);
  saveReadFailureJobIds(readIds);
  updateNotificationUnreadIndicator();
}

function notificationAge(value) {
  const time = new Date(value || '').getTime();
  if (!Number.isFinite(time)) return '';
  const minutes = Math.max(0, Math.floor((Date.now() - time) / 60000));
  if (minutes < 1) return '방금 전';
  if (minutes < 60) return `${minutes}분 전`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}시간 전`;
  return `${Math.floor(hours / 24)}일 전`;
}

function setPanelState(panel, trigger, isOpen) {
  panel.hidden = !isOpen;
  trigger.setAttribute('aria-expanded', String(isOpen));
  if (!isOpen && panel === connectionPanel) closeCalendarSelector();
  if (isOpen) {
    markMutationFailuresRead();
    renderRecordStatus();
  }
}

function closeFloatingPanels() {
  setPanelState(connectionPanel, connectButton, false);
}

function renderGrid() {
  timeAxis.replaceChildren();
  scheduleGrid.replaceChildren();
  const axisFragment = document.createDocumentFragment();
  const gridFragment = document.createDocumentFragment();

  if (!state.timelineDates.length) state.timelineDates = initialTimelineDates();
  for (const [dayIndex, date] of state.timelineDates.entries()) {
    for (let index = 0; index < SLOT_COUNT; index += 1) {
      const axisSlot = document.createElement('button');
      axisSlot.type = 'button';
      axisSlot.className = 'time-slot';
      axisSlot.dataset.slot = String(index);
      axisSlot.dataset.day = date;
      if (dayIndex > 0 && index === 0) axisSlot.classList.add('is-day-boundary');
      if (index % 2 === 0) {
        const hourLabel = document.createElement('span');
        hourLabel.className = 'hour-label';
        hourLabel.textContent = String(Math.floor(index / 2)).padStart(2, '0');
        axisSlot.append(hourLabel);
      }
      axisSlot.setAttribute('aria-label', `${dateLabelText(date)} ${timeRangeForSlot(index)} 선택`);
      axisFragment.append(axisSlot);

      const gridSlot = document.createElement('button');
      gridSlot.type = 'button';
      gridSlot.className = 'schedule-slot';
      gridSlot.dataset.slot = String(index);
      gridSlot.dataset.day = date;
      if (dayIndex > 0 && index === 0) gridSlot.classList.add('is-day-boundary');
      gridSlot.setAttribute('aria-label', `${dateLabelText(date)} ${timeRangeForSlot(index)} 선택`);
      gridFragment.append(gridSlot);
    }
  }
  timeAxis.append(axisFragment);
  scheduleGrid.append(gridFragment);
  const totalSlots = state.timelineDates.length * SLOT_COUNT;
  timeAxis.style.gridTemplateRows = `repeat(${totalSlots}, var(--row-height))`;
  scheduleGrid.style.gridTemplateRows = `repeat(${totalSlots}, var(--row-height))`;
  timelineCanvas.style.height = `${state.timelineDates.length * DAY_HEIGHT}px`;
}

function renderHeader() {
  dateLabel.textContent = dateLabelText(state.date);
  dateLabel.setAttribute('aria-label', `${dateLabelText(state.date)} · 탭하면 오늘로 이동`);
  dateLabel.title = '오늘로 이동';
  renderDateCaption();
}

function normalizedDateCaption(value) {
  return String(value || '').replace(/[\u0000-\u001F\u007F]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function renderDateCaption() {
  if (!dateCaption) return;
  const caption = normalizedDateCaption(state.status?.dateCaption);
  dateCaption.textContent = caption;
  dateCaption.hidden = !caption;
}

function comparisonLatestDate() {
  const now = new Date();
  const today = dateKey(now);
  const morningCutoff = new Date(`${today}T10:00:00${KST_OFFSET}`);
  return now.getTime() >= morningCutoff.getTime() ? today : shiftDate(today, -1);
}

function clampComparisonDate(date) {
  const latestDate = comparisonLatestDate();
  return date > latestDate ? latestDate : date;
}

function comparisonIsOpen() {
  return !comparisonScreen.hidden;
}

function renderComparisonHeader() {
  const date = state.comparisonDate || comparisonLatestDate();
  comparisonDateLabel.textContent = dateLabelText(date);
  comparisonDateLabel.setAttribute('aria-label', `${dateLabelText(date)} · 좌우로 밀어 날짜 이동`);
}

function renderComparisonAxis() {
  comparisonAxis.replaceChildren();
  const fragment = document.createDocumentFragment();
  for (let hour = 0; hour < 24; hour += 1) {
    const label = document.createElement('span');
    label.className = 'comparison-hour-label';
    label.style.top = `${hour * 2 * ROW_HEIGHT}px`;
    label.textContent = String(hour).padStart(2, '0');
    fragment.append(label);
  }
  comparisonAxis.append(fragment);
}

function renderComparisonAllDay(container, events) {
  const allDayEvents = events.filter((event) => event.isAllDay);
  container.replaceChildren();
  container.hidden = allDayEvents.length === 0;
  for (const event of allDayEvents) {
    const item = document.createElement('span');
    item.className = 'comparison-all-day-item';
    item.textContent = event.title;
    item.style.setProperty('--comparison-event-color', event.color || '#c2e7ff');
    container.append(item);
  }
}

function renderComparisonColumn(canvas, allDayContainer, events, date, emptyText) {
  const safeEvents = Array.isArray(events) ? events : [];
  canvas.replaceChildren();
  renderComparisonAllDay(allDayContainer, safeEvents);
  const timedEvents = layoutTimedEvents(safeEvents, date);
  for (const item of timedEvents) {
    const block = document.createElement('article');
    block.className = 'comparison-event';
    block.style.top = `${item.start / SLOT_MINUTES * ROW_HEIGHT}px`;
    block.style.height = `${Math.max((item.end - item.start) / SLOT_MINUTES * ROW_HEIGHT, 23)}px`;
    block.style.left = `calc(${item.lane / item.laneCount * 100}% + 3px)`;
    block.style.width = `calc(${100 / item.laneCount}% - 6px)`;
    block.style.backgroundColor = translucentEventColor(item.event.color);
    block.textContent = item.event.title;
    block.setAttribute('aria-label', `${item.event.title}, ${timeForMinutes(item.start)}부터 ${timeForMinutes(item.end)}까지`);
    canvas.append(block);
  }
  if (!timedEvents.length && !allDayContainer.childElementCount) {
    const empty = document.createElement('p');
    empty.className = 'comparison-empty';
    empty.textContent = emptyText;
    canvas.append(empty);
  }
}

function renderComparison(view) {
  renderComparisonHeader();
  renderComparisonAxis();
  const date = view?.date || state.comparisonDate;
  renderComparisonColumn(
    comparisonPlanCanvas,
    comparisonPlanAllDay,
    view?.plan?.items,
    date,
    view?.plan?.capturedAt ? '계획 없음' : '10시 기록 없음'
  );
  renderComparisonColumn(comparisonActualCanvas, comparisonActualAllDay, view?.actual?.items, date, '기록 없음');
}

function renderComparisonLoading() {
  renderComparisonHeader();
  renderComparisonAxis();
  comparisonPlanAllDay.hidden = true;
  comparisonActualAllDay.hidden = true;
  comparisonPlanAllDay.replaceChildren();
  comparisonActualAllDay.replaceChildren();
  for (const canvas of [comparisonPlanCanvas, comparisonActualCanvas]) {
    canvas.replaceChildren();
    const loading = document.createElement('p');
    loading.className = 'comparison-empty';
    loading.textContent = '불러오는 중';
    canvas.append(loading);
  }
}

function scrollToComparisonDate(date, generation) {
  window.requestAnimationFrame(() => {
    if (!comparisonColumns || !comparisonIsOpen() || generation !== comparisonLoadGeneration || state.comparisonDate !== date) return;
    if (!isToday(date)) {
      comparisonColumns.scrollTop = 0;
      return;
    }
    const canvasTop = comparisonPlanCanvas.getBoundingClientRect().top
      - comparisonColumns.getBoundingClientRect().top + comparisonColumns.scrollTop;
    comparisonColumns.scrollTop = Math.max(0,
      canvasTop + minutesNow(date) / SLOT_MINUTES * ROW_HEIGHT - comparisonColumns.clientHeight * 0.36);
  });
}

async function loadComparison(date = state.comparisonDate || comparisonLatestDate(), { preserveScroll = false } = {}) {
  const targetDate = clampComparisonDate(date);
  state.comparisonDate = targetDate;
  const generation = ++comparisonLoadGeneration;
  renderComparisonLoading();
  if (!preserveScroll) scrollToComparisonDate(targetDate, generation);
  try {
    const view = await request(`/api/calendar/comparison?date=${encodeURIComponent(targetDate)}`);
    if (!comparisonIsOpen() || generation !== comparisonLoadGeneration || state.comparisonDate !== targetDate) return;
    renderComparison(view);
  } catch (error) {
    if (!comparisonIsOpen() || generation !== comparisonLoadGeneration) return;
    if (requiresCalendarReconnect(error)) {
      closeComparison();
      showCalendarReconnectRecovery(error);
      return;
    }
    renderComparison({ date: targetDate, plan: { items: [] }, actual: { items: [] } });
    setAppMessage(error.message, 'error');
  }
}

function openComparison() {
  closeFloatingPanels();
  closePicker();
  state.comparisonDate = comparisonLatestDate();
  comparisonScreen.hidden = false;
  document.body.classList.add('comparison-mode');
  void loadComparison(state.comparisonDate);
}

function closeComparison() {
  if (!comparisonIsOpen()) return;
  comparisonLoadGeneration += 1;
  comparisonScreen.hidden = true;
  document.body.classList.remove('comparison-mode');
}

function navigateComparisonDate(amount) {
  const current = state.comparisonDate || comparisonLatestDate();
  const target = clampComparisonDate(shiftDate(current, amount));
  if (target === current) return;
  void loadComparison(target);
}

function readableTextColor(hex) {
  const value = (hex || '').replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(value)) return '#151515';
  const channels = [0, 2, 4].map((offset) => Number.parseInt(value.slice(offset, offset + 2), 16) / 255);
  const [red, green, blue] = channels.map((channel) => (
    channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  ));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue > 0.5 ? '#151515' : '#ffffff';
}

function translucentEventColor(hex) {
  const value = (hex || '').replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(value)) return '#edf3f8';
  const red = Number.parseInt(value.slice(0, 2), 16);
  const green = Number.parseInt(value.slice(2, 4), 16);
  const blue = Number.parseInt(value.slice(4, 6), 16);
  return `rgba(${red}, ${green}, ${blue}, 0.42)`;
}

function isGrayScheduleEvent(event) {
  const color = String(event?.color || '').trim().toLowerCase();
  return event?.colorId === '8' || color === scheduleColors.gray.toLowerCase() || color === '#e1e1e1';
}

function dayEventInterval(event, date = state.date) {
  if (event.isAllDay) return null;
  const start = Math.max(0, dateTimeToMinutes(date, event.start));
  const end = Math.min(24 * 60, dateTimeToMinutes(date, event.end));
  return end > start ? { start, end } : null;
}

function isLessonEvent(event) {
  const title = (event?.title || '').replace(/[\u0000-\u001F\u007F]/g, '').trim();
  return /^수업\s*\/\s*/.test(title);
}

function eventDurationMinutes(event) {
  if (!event?.start || !event?.end) return 0;
  return Math.round((new Date(event.end).getTime() - new Date(event.start).getTime()) / 60000);
}

function durationLabel(minutes) {
  const safeMinutes = Math.max(0, Math.round(minutes || 0));
  const hours = Math.floor(safeMinutes / 60);
  const rest = safeMinutes % 60;
  if (!hours) return `${rest}분`;
  return rest ? `${hours}시간 ${rest}분` : `${hours}시간`;
}

function isPastFortyFiveMinuteLesson(event) {
  return isLessonEvent(event) && eventDurationMinutes(event) === 45 && new Date(event.end).getTime() <= Date.now();
}

function isFutureScheduledEvent(event) {
  if (!event?.start) return false;
  if (/^\d{4}-\d{2}-\d{2}$/.test(event.start)) return event.start > dateKey(new Date());
  return new Date(event.start).getTime() > Date.now();
}

function requiresFutureLessonConfirmation(event) {
  return isLessonEvent(event) && isFutureScheduledEvent(event);
}

function layoutTimedEvents(events, date = state.date) {
  const items = events
    .filter((event) => !event.isAllDay)
    .map((event) => ({ event, ...dayEventInterval(event, date) }))
    .filter((item) => item.end > item.start)
    .sort((left, right) => left.start - right.start || left.end - right.end);

  const groups = [];
  let currentGroup = [];
  let groupEnd = -1;
  for (const item of items) {
    if (currentGroup.length && item.start >= groupEnd) {
      groups.push(currentGroup);
      currentGroup = [];
      groupEnd = -1;
    }
    currentGroup.push(item);
    groupEnd = Math.max(groupEnd, item.end);
  }
  if (currentGroup.length) groups.push(currentGroup);

  return groups.flatMap((group) => {
    const active = [];
    let maxLane = 0;
    for (const item of group) {
      for (let index = active.length - 1; index >= 0; index -= 1) {
        if (active[index].end <= item.start) active.splice(index, 1);
      }
      const occupied = new Set(active.map((activeItem) => activeItem.lane));
      let lane = 0;
      while (occupied.has(lane)) lane += 1;
      item.lane = lane;
      active.push(item);
      maxLane = Math.max(maxLane, lane + 1);
    }
    return group.map((item) => ({ ...item, laneCount: maxLane }));
  });
}

function renderAllDayEvents(events) {
  const allDayEvents = events.filter((event) => event.isAllDay);
  allDayRow.replaceChildren();
  allDayRow.hidden = allDayEvents.length === 0;
  for (const event of allDayEvents) {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'all-day-item';
    if (isGrayScheduleEvent(event)) item.classList.add('is-gray-event');
    item.dataset.eventId = event.id;
    item.dataset.day = state.date;
    item.textContent = event.title;
    item.style.setProperty('--event-color', event.color || '#c2e7ff');
    item.setAttribute('aria-label', `${event.title}, 종일 일정`);
    allDayRow.append(item);
  }
}

function renderEvents() {
  eventLayer.replaceChildren();
  const fragment = document.createDocumentFragment();
  for (const [dayIndex, date] of state.timelineDates.entries()) {
    const view = timelineView(date);
    if (!view) continue;
    for (const item of layoutTimedEvents(view.items, date)) {
      const block = document.createElement('button');
      block.type = 'button';
      block.className = 'event-block';
      if (isGrayScheduleEvent(item.event)) block.classList.add('is-gray-event');
      if (isUnrecordedPlannedEvent(item.event)) block.classList.add('is-unrecorded-plan');
      block.dataset.eventId = item.event.id;
      block.dataset.day = date;
      block.style.top = `${dayIndex * DAY_HEIGHT + item.start / SLOT_MINUTES * ROW_HEIGHT}px`;
      block.style.height = `${Math.max((item.end - item.start) / SLOT_MINUTES * ROW_HEIGHT, 23)}px`;
      block.style.left = `calc(${item.lane / item.laneCount * 100}% + 4px)`;
      block.style.width = `calc(${100 / item.laneCount}% - 8px)`;
      block.style.backgroundColor = translucentEventColor(item.event.color);
      block.setAttribute('aria-label', `${item.event.title}, ${timeForMinutes(item.start)}부터 ${timeForMinutes(item.end)}까지`);
      if (item.event.pending) {
        block.classList.add('is-pending');
        block.setAttribute('aria-busy', 'true');
        block.setAttribute('aria-label', `${item.event.title}, 반영 대기`);
      }
      const title = document.createElement('span');
      title.className = 'event-title';
      title.textContent = item.event.title;
      block.append(title);
      if ([15, 45].includes(item.start % 60)) {
        const startNote = document.createElement('span');
        startNote.className = 'event-start-note';
        startNote.textContent = `${timeForMinutes(item.start)} 시작`;
        block.append(startNote);
      }
      fragment.append(block);
    }
  }
  eventLayer.append(fragment);
}

function timeForMinutes(minutes) {
  const safeMinutes = Math.max(0, Math.min(minutes, 24 * 60));
  return `${String(Math.floor(safeMinutes / 60)).padStart(2, '0')}:${String(Math.round(safeMinutes % 60)).padStart(2, '0')}`;
}

function isUnrecordedPlannedEvent(event) {
  if (event?.recordingState !== 'planned' || !event.start || event.isAllDay) return false;
  const startAt = new Date(event.start).getTime();
  return Number.isFinite(startAt) && startAt <= Date.now();
}

function mergedIntervals(includePlanned = false, date = state.date) {
  const view = timelineView(date);
  if (!view) return [];
  const intervals = view.items
    .filter((event) => includePlanned || !isUnrecordedPlannedEvent(event))
    .map((event) => dayEventInterval(event, date))
    .filter(Boolean)
    .sort((left, right) => left.start - right.start);
  const merged = [];
  for (const interval of intervals) {
    const previous = merged.at(-1);
    if (previous && interval.start <= previous.end) previous.end = Math.max(previous.end, interval.end);
    else merged.push({ ...interval });
  }
  return merged;
}

function missingIntervals(date = state.date) {
  return gapsForIntervals(mergedIntervals(false, date), date);
}

function visualEmptyIntervals(date = state.date) {
  return gapsForIntervals(mergedIntervals(true, date), date);
}

function gapsForIntervals(intervals, date = state.date) {
  if (!timelineView(date)) return [];
  const today = isToday(date);
  const now = today ? minutesNow(date) : null;
  const latestMinute = today ? now : date < dateKey(new Date()) ? 24 * 60 : 0;
  if (latestMinute <= 0) return [];

  const gaps = [];
  let cursor = 0;
  for (const interval of intervals) {
    if (interval.start > cursor) gaps.push({ start: cursor, end: Math.min(interval.start, latestMinute) });
    cursor = Math.max(cursor, interval.end);
    if (cursor >= latestMinute) break;
  }
  if (cursor < latestMinute) gaps.push({ start: cursor, end: latestMinute });
  return gaps.filter((gap) => gap.end > gap.start);
}

function currentUnrecordedMinutes(date = state.date) {
  if (!isToday(date) || !timelineView(date)) return null;
  const now = minutesNow(date);
  let recordedUntil = 0;
  for (const interval of mergedIntervals(false, date)) {
    if (now < interval.start) break;
    if (now < interval.end) return null;
    recordedUntil = Math.max(recordedUntil, interval.end);
  }
  return Math.max(1, now - recordedUntil);
}

function renderCurrentUnrecordedHeader() {
  const elapsedMinutes = currentUnrecordedMinutes();
  headerStatus.textContent = elapsedMinutes === null ? '' : `미기록 ${elapsedMinutes}분째`;
}

function renderMissingIntervals() {
  missingLayer.replaceChildren();
  const fragment = document.createDocumentFragment();
  let nowLineTop = null;

  for (const [dayIndex, date] of state.timelineDates.entries()) {
    const gaps = visualEmptyIntervals(date);
    const now = isToday(date) ? minutesNow(date) : -1;
    if (isToday(date)) nowLineTop = dayIndex * DAY_HEIGHT + now / SLOT_MINUTES * ROW_HEIGHT;

    for (const gap of gaps) {
      const isCurrent = now >= gap.start && now < gap.end;
      const block = document.createElement('div');
      block.className = `missing-block${isCurrent ? ' is-current' : ''}`;
      block.style.top = `${dayIndex * DAY_HEIGHT + gap.start / SLOT_MINUTES * ROW_HEIGHT}px`;
      block.style.height = `${Math.max((gap.end - gap.start) / SLOT_MINUTES * ROW_HEIGHT, 10)}px`;
      block.setAttribute('aria-hidden', 'true');
      fragment.append(block);
    }
  }
  missingLayer.append(fragment);
  renderCurrentUnrecordedHeader();

  nowLine.hidden = nowLineTop === null;
  if (nowLineTop !== null) nowLine.style.top = `${nowLineTop}px`;
}

function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest}분`;
  return rest ? `${hours}시간 ${rest}분` : `${hours}시간`;
}

function selectionSpan() {
  const span = state.selection?.span;
  return Number.isInteger(span) && span > 1 ? span : 1;
}

function renderSelection() {
  selectionLayer.replaceChildren();
  if (!state.selection) return;
  const selectionDate = state.selection.date || state.date;
  const dayIndex = timelineDayIndex(selectionDate);
  if (dayIndex < 0) return;
  const selectedEvent = state.moveMode?.event || state.eventTarget;
  const selectedInterval = selectedEvent ? dayEventInterval(selectedEvent, selectionDate) : null;
  const selectionStart = state.moveMode
    ? state.selection.index * SLOT_MINUTES
    : selectedInterval?.start ?? state.selection.index * SLOT_MINUTES;
  const selectionDuration = state.moveMode && selectedEvent
    ? Math.max(1, eventDurationMinutes(selectedEvent))
    : selectedInterval ? Math.max(1, selectedInterval.end - selectedInterval.start) : selectionSpan() * SLOT_MINUTES;
  const marker = document.createElement('div');
  marker.className = state.moveMode ? 'selection-marker is-move-target' : slotDragState?.active ? 'selection-marker is-dragging' : 'selection-marker';
  marker.style.top = `${dayIndex * DAY_HEIGHT + selectionStart / SLOT_MINUTES * ROW_HEIGHT}px`;
  marker.style.height = `${selectionDuration / SLOT_MINUTES * ROW_HEIGHT}px`;
  selectionLayer.append(marker);
}

function renderDayDividers() {
  if (!dayDividerLayer) return;
  dayDividerLayer.replaceChildren();
  const fragment = document.createDocumentFragment();
  for (let index = 1; index < state.timelineDates.length; index += 1) {
    const divider = document.createElement('div');
    divider.className = 'day-divider';
    divider.style.top = `${index * DAY_HEIGHT}px`;
    divider.setAttribute('aria-hidden', 'true');
    fragment.append(divider);
  }
  dayDividerLayer.append(fragment);
}

function renderTimeline() {
  renderGrid();
  renderHeader();
  renderAllDayEvents(state.view?.items ?? []);
  renderEvents();
  renderMissingIntervals();
  renderDayDividers();
  renderSelection();
}

function eventForDay(date, eventId) {
  return timelineView(date)?.items.find((event) => event.id === eventId) || null;
}

function eventConflicts(index, ignoredEventId = null, date = state.date, durationMinutes = SLOT_MINUTES) {
  const slotStart = index * SLOT_MINUTES;
  const slotEnd = Math.min(24 * 60, slotStart + Math.max(SLOT_MINUTES, durationMinutes));
  return (timelineView(date)?.items ?? []).filter((event) => {
    if (event.isAllDay || event.id === ignoredEventId) return false;
    const interval = dayEventInterval(event, date);
    return interval && interval.start < slotEnd && interval.end > slotStart;
  });
}

function moveTargetWindow(event, date, index) {
  const duration = Math.max(1, eventDurationMinutes(event));
  const start = dateTimeAt(date, timeForSlot(index));
  return { start, end: addMinutesToDateTime(start, duration), duration };
}

function canMoveToTarget(event, date, index) {
  if (!event || !timelineView(date)) return false;
  const target = moveTargetWindow(event, date, index);
  if (target.duration > 24 * 60) return false;
  const nextDayStart = dateTimeAt(shiftDate(date, 1), '00:00');
  return new Date(target.end).getTime() <= new Date(nextDayStart).getTime() || Boolean(timelineView(shiftDate(date, 1)));
}

function allTimelineEvents() {
  const events = new Map();
  for (const date of state.timelineDates) {
    for (const event of timelineView(date)?.items ?? []) {
      const previous = events.get(event.id);
      if (!previous || event.pending) events.set(event.id, event);
    }
  }
  return [...events.values()];
}

function eventAbsoluteRange(event) {
  if (!event?.start || !event?.end) return null;
  const start = event.isAllDay ? dateTimeAt(event.start, '00:00') : event.start;
  const end = event.isAllDay ? dateTimeAt(event.end, '00:00') : event.end;
  const startAt = new Date(start).getTime();
  const endAt = new Date(end).getTime();
  return Number.isFinite(startAt) && Number.isFinite(endAt) && endAt > startAt ? { startAt, endAt } : null;
}

function moveConflicts(event, date, index) {
  const target = moveTargetWindow(event, date, index);
  const targetStart = new Date(target.start).getTime();
  const targetEnd = new Date(target.end).getTime();
  return allTimelineEvents().filter((candidate) => {
    if (candidate.id === event?.id) return false;
    const range = eventAbsoluteRange(candidate);
    return range && range.startAt < targetEnd && range.endAt > targetStart;
  });
}

function moveTargetLabel(event, date, index) {
  const target = moveTargetWindow(event, date, index);
  const endDate = dateKey(new Date(target.end));
  const endTime = timeForMinutes(dateTimeToMinutes(endDate, target.end));
  return endDate === date
    ? `${timeForSlot(index)}–${endTime}`
    : `${dateLabelText(date)} ${timeForSlot(index)}–${dateLabelText(endDate)} ${endTime}`;
}

function openPicker() {
  pickerDrawer.hidden = false;
  drawerScrim.hidden = false;
  document.body.classList.add('drawer-open');
}

function closePicker() {
  pickerDrawer.hidden = true;
  drawerScrim.hidden = true;
  document.body.classList.remove('drawer-open');
  state.moveMode = null;
  state.pendingTitle = null;
  state.pendingCategoryId = null;
  state.pendingColorId = undefined;
  state.pendingTravel = null;
  state.travelOrigin = null;
  state.category = null;
  state.conflictEvent = null;
  state.eventTarget = null;
  state.eventAction = null;
  state.durationMinutes = null;
  state.futureWarning = null;
  state.futureAcknowledged = false;
  state.quickCategoryEditing = false;
  state.quickCategoryEditTarget = null;
  state.quickCategoryDeleteTarget = null;
  state.quickCategoryEditScopeId = null;
  state.selection = null;
  renderSelection();
}

function pickerButton(label, callback, className = 'choice-button', color = null) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.textContent = label;
  if (color) {
    button.classList.add('is-schedule-category');
    button.style.setProperty('--choice-color', color);
  }
  button.addEventListener('click', callback);
  return button;
}

function colorForCategory(category) {
  if (typeof category?.colorId === 'string') return calendarColorForId(category.colorId);
  if (category?.color === 'default') return state.view?.defaultColor || '#c2e7ff';
  return scheduleColors[category?.color] || state.view?.defaultColor || '#c2e7ff';
}

function calendarColorOptions() {
  const fallbackColors = ['#a4bdfc', '#7ae7bf', '#dbadff', '#ff887c', '#fbd75b', '#ffb878', '#46d6db', '#e1e1e1', '#5484ed', '#51b749', '#dc2127'];
  const fallback = [
    { id: 'default', color: state.view?.defaultColor || '#c2e7ff' },
    ...fallbackColors.map((color, index) => ({ id: String(index + 1), color }))
  ];
  return state.view?.calendarColors?.length ? state.view.calendarColors : fallback;
}

function editableCalendarColorOptions() {
  const fallback = [
    { id: 'default', color: state.view?.defaultColor || '#c2e7ff' },
    { id: '6', color: '#ffb878' },
    { id: '7', color: '#46d6db' },
    { id: '8', color: '#e1e1e1' }
  ];
  const available = calendarColorOptions();
  return fallback.map((option) => available.find((candidate) => candidate.id === option.id) || option);
}

function calendarColorForId(colorId) {
  return calendarColorOptions().find((option) => option.id === colorId)?.color || state.view?.defaultColor || '#c2e7ff';
}

function usageForCategory(category) {
  const appUsage = state.view?.quickCategoryUsage?.[category.id];
  const calendarUsage = state.view?.calendarCategoryUsage?.[category.id];
  const childUsage = (category.children || []).map((child) => usageForCategory(child));
  const appLastUsedAt = appUsage?.lastUsedAt ? new Date(appUsage.lastUsedAt).getTime() : 0;
  const calendarLastUsedAt = calendarUsage?.lastUsedAt ? new Date(calendarUsage.lastUsedAt).getTime() : 0;
  const appCount = Number(appUsage?.count || 0) + childUsage.reduce((total, usage) => total + usage.appCount, 0);
  const calendarCount = Number(calendarUsage?.count || 0) + childUsage.reduce((total, usage) => total + usage.calendarCount, 0);
  const analysisCount = Math.max(Number(category?.analysisCount || 0), ...childUsage.map((usage) => usage.analysisCount));
  const analysisLastUsedAt = Math.max(Number(category?.analysisLastUsedAt || 0), ...childUsage.map((usage) => usage.analysisLastUsedAt));
  const lastUsedAt = Math.max(appLastUsedAt, calendarLastUsedAt, analysisLastUsedAt, ...childUsage.map((usage) => usage.lastUsedAt));
  return {
    appCount,
    calendarCount,
    analysisCount,
    analysisLastUsedAt,
    score: calendarCount + appCount * 2 + analysisCount,
    lastUsedAt: Number.isFinite(lastUsedAt) ? lastUsedAt : 0
  };
}

function sortedCategories(items) {
  return [...items].sort((left, right) => {
    const leftUsage = usageForCategory(left);
    const rightUsage = usageForCategory(right);
    if (leftUsage.score !== rightUsage.score) return rightUsage.score - leftUsage.score;
    if (leftUsage.lastUsedAt !== rightUsage.lastUsedAt) return rightUsage.lastUsedAt - leftUsage.lastUsedAt;
    return left.label.localeCompare(right.label, 'ko');
  });
}

function categoryPickerButton(category) {
  return pickerButton(
    category.label,
    () => chooseCategory(category),
    'choice-button',
    colorForCategory(category)
  );
}

function detailCategoryPickerButton(category) {
  return pickerButton(
    `/ ${category.label}`,
    () => chooseCategory(category),
    'choice-button detail-child-button',
    colorForCategory(category)
  );
}

function detailsCategoryPath(category, parent) {
  if (category?.id && categoryById(category.id)) return categoryRecordTitle(category);
  const categories = [];
  let details = { category, parent };
  while (details?.category) {
    categories.unshift(details.category);
    details = details.parent;
  }
  return categories.map((item) => item.label).filter(Boolean).join(' / ');
}

function detailParentCategoryPickerButton(category, title = category.title || category.prefix || category.label) {
  return pickerButton(
    title,
    () => beginResolution(title, category.id, null, categoryColorId(category)),
    'choice-button',
    colorForCategory(category)
  );
}

function appendCategoryButtons(container, items, groupByColor = false) {
  if (!groupByColor) {
    for (const category of sortedCategories(items)) container.append(categoryPickerButton(category));
    return;
  }

  const colorOrder = [...new Set(items.map((category) => categoryColorId(category)))];
  for (const color of colorOrder) {
    const group = sortedCategories(items.filter((category) => categoryColorId(category) === color));
    if (!group.length) continue;
    const groupElement = document.createElement('div');
    groupElement.className = 'category-color-group';
    for (const category of group) groupElement.append(categoryPickerButton(category));
    container.append(groupElement);
  }
}

function renderPicker() {
  if (!state.selection) return;
  const span = selectionSpan();
  pickerTime.textContent = span > 1
    ? `${timeForSlot(state.selection.index)}–${timeForMinutes(Math.min(24 * 60, (state.selection.index + span) * SLOT_MINUTES))} · ${formatDuration(span * SLOT_MINUTES)}`
    : timeRangeForSlot(state.selection.index);
  pickerTime.classList.remove('is-event-title');
  pickerDrawer.classList.remove('is-event-detail');
  eventTitleEditButton.hidden = true;
  eventTitleEditButton.onclick = null;
  quickCategoryEditButton.hidden = true;
  quickCategoryEditButton.classList.toggle('is-active', state.quickCategoryEditing);
  quickCategoryEditButton.setAttribute('aria-label', state.quickCategoryEditing ? '빠른 등록 수정 완료' : '빠른 등록 수정');
  pickerContent.replaceChildren();
  openPicker();

  if (state.moveMode?.stage === 'pick-destination') {
    const copy = document.createElement('p');
    copy.className = 'drawer-copy';
    copy.textContent = '왼쪽 시간축에서 옮길 시작 칸을 선택하세요. 기존 일정의 길이와 색상은 유지됩니다.';
    pickerContent.append(copy);
    return;
  }

  if (state.futureWarning) {
    renderFutureLessonWarning();
    return;
  }

  if (state.eventAction === 'menu' && state.eventTarget) {
    renderExistingEventPicker();
    return;
  }

  if (state.eventAction === 'title-edit' && state.eventTarget) {
    renderTitleEditPicker();
    return;
  }

  if (state.quickCategoryEditing) {
    if (state.quickCategoryDeleteTarget) renderQuickCategoryDeleteConfirmation(state.quickCategoryDeleteTarget);
    else if (state.quickCategoryEditTarget) renderQuickCategoryEditForm(state.quickCategoryEditTarget);
    else renderQuickCategoryEditor();
    return;
  }

  if (state.category?.mode === 'details') {
    renderDetailsPicker();
    return;
  }

  if (state.category?.mode === 'travel-origin') {
    renderTravelOriginPicker();
    return;
  }

  if (state.category?.mode === 'travel-destination') {
    renderTravelDestinationPicker();
    return;
  }

  if (state.category?.mode === 'travel-custom') {
    renderTravelCustomPicker();
    return;
  }

  if (state.category?.mode === 'custom') {
    renderCustomPicker();
    return;
  }

  if (canEditQuickCategories()) quickCategoryEditButton.hidden = false;
  renderCategoryPicker();
}

function canEditQuickCategories() {
  return Boolean(
    state.status?.connected
    && state.status?.onboarding?.state === 'ready'
    && !state.eventAction
    && (!state.category || state.category.mode === 'details')
    && !state.moveMode
    && !state.futureWarning
    && !profileAnalysisIsActive()
  );
}

function renderCategoryPicker() {
  const isEditing = state.eventAction === 'edit';
  const isAddingParallel = state.eventAction === 'parallel';
  const stack = document.createElement('div');
  stack.className = 'choice-stack';
  appendCategoryButtons(stack, currentCategories(), true);
  stack.append(pickerButton('직접 입력', () => {
    state.pendingCategoryId = null;
    state.category = { mode: 'custom', prefix: '' };
    renderPicker();
  }, 'subtle-button'));
  const selection = state.selection;
  if (!isEditing && !isAddingParallel && selection) {
    const cached = usualByDate.get(selection.date);
    const suggestion = cached && typeof cached.then !== 'function' ? cached[String(selection.index)] : null;
    if (suggestion) pickerContent.append(usualSuggestionNode(suggestion));
    else if (!cached || typeof cached.then === 'function') {
      void loadUsual(selection.date).then((slots) => {
        const found = slots[String(selection.index)];
        const stillHere = state.selection === selection && !pickerDrawer.hidden && !state.category && !state.eventAction && !state.quickCategoryEditing;
        if (found && stillHere && !pickerContent.querySelector('.usual-suggestion')) pickerContent.prepend(usualSuggestionNode(found));
      });
    }
  }
  if (isEditing || isAddingParallel) {
    const copy = document.createElement('p');
    copy.className = 'drawer-copy';
    copy.textContent = isEditing
      ? '어떤 기록으로 바꿀까요? 기존 일정의 시간 길이는 유지됩니다.'
      : '기존 일정은 유지하고, 함께 남길 기록을 고르세요.';
    pickerContent.append(copy);
  }
  pickerContent.append(stack);
}

function renderExistingEventPicker() {
  const event = state.eventTarget;
  const interval = dayEventInterval(event);
  pickerDrawer.classList.add('is-event-detail');
  pickerTime.textContent = event.title;
  pickerTime.classList.add('is-event-title');
  eventTitleEditButton.hidden = false;
  eventTitleEditButton.onclick = () => {
    state.pendingTitle = event.title;
    if (requiresFutureLessonConfirmation(event)) {
      confirmFutureLessonAction('rename', event);
      return;
    }
    state.eventAction = 'title-edit';
    renderPicker();
  };
  const time = document.createElement('p');
  time.className = 'event-time-summary';
  time.textContent = interval ? `${timeForMinutes(interval.start)}–${timeForMinutes(interval.end)}` : '종일';
  const mainActions = document.createElement('div');
  mainActions.className = 'event-action-row';
  mainActions.append(
    pickerButton('삭제', () => {
      state.pendingTitle = event.title;
      if (requiresFutureLessonConfirmation(event)) confirmFutureLessonAction('delete', event);
      else resolveSchedule('delete');
    }, 'choice-button is-destructive'),
    pickerButton('추가 기록', () => {
      state.eventAction = 'parallel';
      state.category = null;
      renderPicker();
    }, 'choice-button is-positive')
  );
  const colorChoices = document.createElement('div');
  colorChoices.className = 'event-color-row';
  const selectedColorId = event.colorId || 'default';
  for (const option of editableCalendarColorOptions()) {
    const swatch = document.createElement('button');
    swatch.type = 'button';
    swatch.className = 'event-color-swatch';
    if (option.id === selectedColorId) swatch.classList.add('is-selected');
    swatch.style.setProperty('--event-swatch-color', option.color);
    swatch.setAttribute('aria-label', '일정 색상 변경');
    swatch.addEventListener('click', () => {
      state.pendingTitle = event.title;
      state.pendingColorId = option.id;
      if (requiresFutureLessonConfirmation(event)) confirmFutureLessonAction('set_color', event);
      else resolveSchedule('set_color');
    });
    colorChoices.append(swatch);
  }
  const durationControls = interval ? renderInlineDurationControls(event) : null;
  const secondaryActions = document.createElement('div');
  secondaryActions.className = 'choice-stack event-secondary-actions';
  if (isPastFortyFiveMinuteLesson(event)) {
    secondaryActions.append(pickerButton('1시간으로 변경', () => {
      state.pendingTitle = event.title;
      resolveSchedule('extend_lesson_60');
    }));
  }
  pickerContent.append(time, mainActions, colorChoices);
  if (durationControls) pickerContent.append(durationControls);
  if (secondaryActions.childElementCount) pickerContent.append(secondaryActions);
}

function renderTitleEditPicker() {
  const event = state.eventTarget;
  pickerTime.textContent = '이름 수정';
  const form = document.createElement('form');
  form.className = 'custom-form';
  const input = document.createElement('input');
  input.type = 'text';
  input.maxLength = 180;
  input.value = event.title;
  input.setAttribute('aria-label', '일정 이름');
  const submit = document.createElement('button');
  submit.type = 'submit';
  submit.className = 'primary-action';
  submit.textContent = '적용';
  form.append(input, submit);
  form.addEventListener('submit', (formEvent) => {
    formEvent.preventDefault();
    const title = input.value.replace(/[\u0000-\u001F\u007F]/g, '').replace(/\s+/g, ' ').trim();
    if (!title) {
      input.setCustomValidity('일정 이름을 입력해 주세요.');
      input.reportValidity();
      return;
    }
    input.setCustomValidity('');
    state.pendingTitle = title;
    resolveSchedule('rename');
  });
  pickerContent.append(form);
  queueMicrotask(() => {
    input.focus();
    input.setSelectionRange(0, input.value.length);
  });
}

function renderInlineDurationControls(event) {
  const duration = Math.max(30, eventDurationMinutes(event));
  const controls = document.createElement('div');
  controls.className = 'duration-stepper inline-duration-stepper';
  const decrease = pickerButton('−', () => {
    changeEventDuration(event, Math.max(30, duration - 30));
  }, 'duration-button');
  decrease.disabled = duration <= 30;
  decrease.setAttribute('aria-label', '30분 줄이기');

  const value = document.createElement('output');
  value.className = 'duration-value';
  value.textContent = durationLabel(duration);
  value.setAttribute('aria-live', 'polite');

  const increase = pickerButton('＋', () => {
    changeEventDuration(event, Math.min(24 * 60, duration + 30));
  }, 'duration-button');
  increase.disabled = duration >= 24 * 60;
  increase.setAttribute('aria-label', '30분 늘리기');
  controls.append(decrease, value, increase);

  return controls;
}

function changeEventDuration(event, durationMinutes) {
  const currentDuration = Math.max(30, eventDurationMinutes(event));
  if (durationMinutes === currentDuration) return;
  state.pendingTitle = event.title;
  state.durationMinutes = durationMinutes;
  if (requiresFutureLessonConfirmation(event)) {
    confirmFutureLessonAction('adjust_duration', event);
    return;
  }
  resolveSchedule('adjust_duration');
}

function confirmFutureLessonAction(action, event) {
  state.futureWarning = {
    action,
    eventId: event.id,
    eventDate: state.moveMode?.date || state.selection?.date || state.date
  };
  renderPicker();
}

function renderFutureLessonWarning() {
  const warning = state.futureWarning;
  const event = eventForDay(warning.eventDate || state.date, warning.eventId);
  if (!event) {
    closePicker();
    setAppMessage('일정을 새로 불러온 뒤 다시 시도해 주세요.', 'error');
    return;
  }
  const interval = dayEventInterval(event, warning.eventDate || state.date);
  pickerTime.textContent = interval ? `${timeForMinutes(interval.start)}–${timeForMinutes(interval.end)}` : '종일';
  const copy = document.createElement('p');
  copy.className = 'drawer-copy future-warning';
  copy.textContent = `“${event.title}”은 아직 시작하지 않은 미래 수업입니다. 변경은 실수로 반영되지 않도록 한 번 더 확인해야 하며, 확인하면 경고 알림도 남습니다.`;
  const actionLabels = { edit: '변경', rename: '이름 수정', delete: '삭제', set_color: '색상 변경', move: '시간 이동', relocate: '시간 이동', replace: '교체', adjust_duration: '시간 간격 변경' };
  const stack = document.createElement('div');
  stack.className = 'choice-stack';
  stack.append(
    pickerButton(`${actionLabels[warning.action] || '변경'} 계속`, () => {
      state.futureWarning = null;
      state.futureAcknowledged = true;
      if (warning.action === 'edit') {
        state.eventTarget = event;
        state.eventAction = 'edit';
        state.category = null;
        renderPicker();
        return;
      }
      if (warning.action === 'rename') {
        state.eventTarget = event;
        state.eventAction = 'title-edit';
        state.pendingTitle = event.title;
        renderPicker();
        return;
      }
      if (warning.action === 'move') {
        state.moveMode = { stage: 'pick-destination', event, date: state.selection.date, sourceIndex: state.selection.index };
        renderPicker();
        return;
      }
      if (warning.action === 'relocate') {
        resolveDirectEventMove();
        return;
      }
      if (warning.action === 'adjust_duration') {
        state.eventTarget = event;
        state.pendingTitle = event.title;
        resolveSchedule('adjust_duration');
        return;
      }
      if (warning.action === 'delete') state.pendingTitle = event.title;
      resolveSchedule(warning.action);
    }, 'choice-button is-dark')
  );
  pickerContent.append(copy, stack);
}

function chooseCategory(category) {
  if (category.id === 'move') {
    state.pendingTravel = null;
    state.travelOrigin = null;
    state.category = { mode: 'travel-origin' };
    renderPicker();
    return;
  }
  // 하위 항목이 없어도 바로 기록하지 않고 그 단계를 연다(맨 위 버튼으로 그대로 기록, 연필로 하위 버튼 추가).
  if (state.category?.mode !== 'details' || state.category.category?.id !== category.id) {
    state.category = {
      mode: 'details',
      category,
      parent: state.category?.mode === 'details' ? state.category : null
    };
    renderPicker();
    return;
  }
  beginResolution(categoryRecordTitle(category), category.id, null, categoryColorId(category));
}

// 하위 항목이 없는 버튼은 바로 기록하고, 아래 알림에서 '+ 세부'를 누르면 세부사항을 붙일 수 있다.
function offerDetailToast(category, payload) {
  const label = document.createElement('span');
  label.textContent = `${payload.title} 기록`;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'app-message-action';
  button.textContent = '+ 세부';
  button.addEventListener('click', () => {
    appMessage.hidden = true;
    openDetailForCreated(category, payload);
  });
  appMessage.replaceChildren(label, button);
  appMessage.dataset.kind = 'info';
  appMessage.classList.add('has-action');
  appMessage.hidden = false;
  window.clearTimeout(setAppMessage.timeout);
  setAppMessage.timeout = window.setTimeout(() => {
    appMessage.hidden = true;
    appMessage.classList.remove('has-action');
  }, 6000);
}

function findCreatedEvent(payload) {
  const items = timelineView(payload.date)?.items || [];
  const start = dateTimeAt(payload.date, payload.startTime);
  return items.find((item) => item.id === payload.clientEventId)
    || items.find((item) => item.title === payload.title && new Date(item.start).getTime() === new Date(start).getTime())
    || null;
}

function openDetailForCreated(category, payload) {
  const event = findCreatedEvent(payload);
  if (!event) {
    setAppMessage('방금 기록한 일정을 찾지 못했어요. 일정을 눌러 이름을 바꿔 주세요.', 'error');
    return;
  }
  selectExistingEvent(event, payload.date);
  state.eventTarget = event;
  state.eventAction = 'edit';
  state.category = { mode: 'custom', prefix: payload.title, colorId: payload.colorId, scopeId: category.id, back: null, saveHint: true };
  renderPicker();
}

function renderDetailsPicker() {
  const { parent } = state.category;
  const category = categoryById(state.category.category.id) || state.category.category;
  state.category.category = category;
  if (canEditQuickCategories()) quickCategoryEditButton.hidden = false;
  const stack = document.createElement('div');
  stack.className = 'choice-stack';
  const detailPrefix = detailsCategoryPath(category, parent);
  stack.append(detailParentCategoryPickerButton(category, detailPrefix));

  const children = document.createElement('div');
  children.className = 'detail-child-group';
  for (const child of sortedCategories(category.children || [])) children.append(detailCategoryPickerButton(child));
  children.append(pickerButton('/ 직접 입력', () => {
    state.pendingCategoryId = null;
    state.category = { mode: 'custom', prefix: detailPrefix, colorId: categoryColorId(category), scopeId: category.id, back: state.category };
    renderPicker();
  }, 'subtle-button detail-child-button'));
  if (children.childElementCount) stack.append(children);
  if (parent) {
    stack.append(pickerButton('이전', () => {
      state.category = parent;
      renderPicker();
    }, 'subtle-button'));
  }
  pickerContent.append(stack);
}

function normalizeTravelLocation(value) {
  return String(value || '')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function isValidTravelLocation(value) {
  return typeof value === 'string' && value.length > 0 && value.length <= 80 && !value.includes('/');
}

function travelTitle(origin, destination) {
  return `이동 / ${origin} ${destination}`;
}

function travelSuggestions(direction) {
  const key = direction === 'origin' ? 'origins' : 'destinations';
  return [...(state.view?.travelLocations?.[key] ?? [])].sort((left, right) => (
    Number(right.usageCount || 0) - Number(left.usageCount || 0) ||
    new Date(right.lastUsedAt || 0).getTime() - new Date(left.lastUsedAt || 0).getTime() ||
    String(left.location).localeCompare(String(right.location), 'ko')
  ));
}

function appendTravelSuggestions(stack, direction) {
  const suggestions = travelSuggestions(direction);
  if (!suggestions.length) {
    const empty = document.createElement('p');
    empty.className = 'drawer-copy';
    empty.textContent = '아직 추천할 장소가 없어요. 직접 입력해 주세요.';
    stack.append(empty);
    return;
  }
  for (const item of suggestions) {
    stack.append(pickerButton(
      item.location,
      () => chooseTravelLocation(direction, item.location),
      'choice-button',
      colorForCategory({ color: 'gray' })
    ));
  }
}

function chooseTravelLocation(direction, value) {
  const location = normalizeTravelLocation(value);
  if (!isValidTravelLocation(location)) {
    setAppMessage('장소 이름에는 슬래시 없이 1~80자로 입력해 주세요.', 'error');
    return;
  }
  if (direction === 'origin') {
    state.travelOrigin = location;
    state.category = { mode: 'travel-destination' };
    renderPicker();
    return;
  }
  if (!state.travelOrigin) {
    state.category = { mode: 'travel-origin' };
    renderPicker();
    return;
  }
  beginResolution(travelTitle(state.travelOrigin, location), 'move', {
    origin: state.travelOrigin,
    destination: location
  }, '8');
}

function renderTravelOriginPicker() {
  const copy = document.createElement('p');
  copy.className = 'drawer-copy';
  copy.textContent = '출발지를 고르세요. 이전 기록에서 많이 사용한 장소가 먼저 표시됩니다.';
  const stack = document.createElement('div');
  stack.className = 'choice-stack';
  appendTravelSuggestions(stack, 'origin');
  stack.append(pickerButton('직접 입력', () => {
    state.category = { mode: 'travel-custom', direction: 'origin' };
    renderPicker();
  }, 'subtle-button'));
  pickerContent.append(copy, stack);
}

function renderTravelDestinationPicker() {
  const copy = document.createElement('p');
  copy.className = 'drawer-copy';
  copy.textContent = `“${state.travelOrigin}”에서 어디로 갈까요? 많이 사용한 도착지가 먼저 표시됩니다.`;
  const stack = document.createElement('div');
  stack.className = 'choice-stack';
  appendTravelSuggestions(stack, 'destination');
  stack.append(
    pickerButton('직접 입력', () => {
      state.category = { mode: 'travel-custom', direction: 'destination' };
      renderPicker();
    }, 'subtle-button'),
    pickerButton('출발지 다시 선택', () => {
      state.travelOrigin = null;
      state.category = { mode: 'travel-origin' };
      renderPicker();
    }, 'subtle-button')
  );
  pickerContent.append(copy, stack);
}

function renderTravelCustomPicker() {
  const direction = state.category.direction;
  const isOrigin = direction === 'origin';
  const copy = document.createElement('p');
  copy.className = 'drawer-copy';
  copy.textContent = `${isOrigin ? '출발지' : '도착지'}를 직접 입력하세요. 슬래시는 사용할 수 없습니다.`;
  const form = document.createElement('form');
  form.className = 'custom-form';
  const input = document.createElement('input');
  input.type = 'text';
  input.maxLength = 80;
  input.placeholder = isOrigin ? '출발지' : '도착지';
  input.autocomplete = 'off';
  const submit = document.createElement('button');
  submit.type = 'submit';
  submit.className = 'primary-action';
  submit.textContent = '선택';
  form.append(input, submit);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const location = normalizeTravelLocation(input.value);
    if (!isValidTravelLocation(location)) {
      input.setCustomValidity('장소 이름에는 슬래시 없이 1~80자로 입력해 주세요.');
      input.reportValidity();
      return;
    }
    input.setCustomValidity('');
    chooseTravelLocation(direction, location);
  });
  pickerContent.append(copy, form, pickerButton('이전', () => {
    state.category = { mode: isOrigin ? 'travel-origin' : 'travel-destination' };
    renderPicker();
  }, 'subtle-button'));
  queueMicrotask(() => input.focus());
}

function renderCustomPicker() {
  const copy = document.createElement('p');
  copy.className = 'drawer-copy';
  copy.textContent = state.category.prefix ? `${state.category.prefix} 뒤에 붙일 세부사항을 입력하세요.` : '기록할 일정을 입력하세요.';
  const form = document.createElement('form');
  form.className = 'custom-form';
  const input = document.createElement('input');
  input.type = 'text';
  input.maxLength = 120;
  input.placeholder = state.category.prefix || '일정 입력';
  input.autocomplete = 'off';
  const submit = document.createElement('button');
  submit.type = 'submit';
  submit.className = 'primary-action';
  submit.textContent = '추가';
  form.append(input, submit);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const detail = input.value.trim();
    const title = state.category.prefix ? detail ? `${state.category.prefix} / ${detail}` : state.category.prefix : detail;
    if (!title) {
      input.focus();
      return;
    }
    const { scopeId, back, colorId } = state.category;
    if (scopeId && detail) rememberCustomDetail(scopeId, detail, title, colorId);
    if (back) state.category = back;
    beginResolution(title, null, null, colorId);
  });
  pickerContent.append(copy, form);
  if (state.category.saveHint && !state.category.back) {
    const hint = document.createElement('p');
    hint.className = 'drawer-copy custom-save-hint';
    hint.textContent = '입력한 세부사항은 다음부터 버튼으로 나와요.';
    pickerContent.append(hint);
  }
  if (state.category.back) {
    const hint = document.createElement('p');
    hint.className = 'drawer-copy custom-save-hint';
    hint.textContent = '입력한 세부사항은 다음부터 버튼으로 나와요.';
    pickerContent.append(hint, pickerButton('이전', () => { state.category = state.category.back; renderPicker(); }, 'subtle-button'));
  }
  queueMicrotask(() => input.focus());
}

// '직접 입력'한 세부사항을 그 단계의 하위 버튼으로 저장한다(같은 이름이 있으면 그대로 둔다).
function rememberCustomDetail(scopeId, label, title, colorId) {
  ensureEditableQuickCategories();
  const scope = categoryById(scopeId, state.profile.categories);
  if (!scope) return;
  const clean = sanitizeQuickCategoryTitle(label);
  if (!clean || clean.includes('/') || (scope.children || []).some((child) => child.label === clean)) return;
  const nextItem = { id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, label: clean, title, colorId: colorId || categoryColorId(scope) };
  state.profile.categories = appendQuickCategoryToScope(state.profile.categories, scopeId, nextItem);
  void saveQuickCategories().catch((error) => setAppMessage(error.message, 'error'));
}

function beginResolution(title, categoryId = null, travel = null, colorId = undefined) {
  state.pendingCategoryId = categoryId;
  state.pendingColorId = colorId;
  state.pendingTravel = travel;
  if (!state.status?.writable) {
    closePicker();
    setPanelState(connectionPanel, connectButton, true);
    setAppMessage('일정을 바꾸려면 Google Calendar 읽기·쓰기 권한을 다시 연결해 주세요.', 'error');
    return;
  }
  if (state.eventAction === 'edit' && state.eventTarget) {
    state.pendingTitle = title;
    resolveSchedule('update');
    return;
  }
  if (state.eventAction === 'parallel' && state.eventTarget) {
    state.pendingTitle = title;
    resolveSchedule('parallel');
    return;
  }
  state.pendingTitle = title;
  resolveSchedule('create');
}

// 트리에서 루트부터 이 항목까지의 경로
function categoryTrail(categoryId, items = currentCategories(), trail = []) {
  for (const category of items || []) {
    const next = [...trail, category];
    if (category.id === categoryId) return next;
    const found = categoryTrail(categoryId, category.children || [], next);
    if (found) return found;
  }
  return null;
}

// 이 버튼을 눌렀을 때 캘린더에 들어갈 제목. 예: 미팅 / 김원태 / 주간 미팅
function categoryRecordTitle(category, items = currentCategories()) {
  const trail = categoryTrail(category?.id, items) || [category];
  let path = '';
  for (const node of trail) {
    path = node.title || node.prefix || (path ? `${path} / ${node.label}` : node.label);
  }
  return path;
}

function categoryById(categoryId, items = currentCategories()) {
  for (const category of items) {
    if (category.id === categoryId) return category;
    const child = categoryById(categoryId, category.children || []);
    if (child) return child;
  }
  return null;
}

function colorForPendingEvent(payload) {
  if (payload.colorId !== undefined) return calendarColorForId(payload.colorId);
  const category = categoryById(payload.categoryId);
  if (category) return colorForCategory(category);
  if (/^(식사|잠|이동|휴식|세면|출근|취침 준비)(?:\s*\/|$)/.test(payload.title)) return scheduleColors.gray;
  if (/^(웨이트 운동|운동|러닝|데이트|미용실|산책|독서|픽업)(?:\s*\/|$)/.test(payload.title)) return scheduleColors.orange;
  return timelineView(payload.date)?.defaultColor || state.view?.defaultColor || '#c2e7ff';
}

function addMinutesToDateTime(dateTime, minutes) {
  const value = new Date(dateTime).getTime();
  return dateTimeString(new Date(value + minutes * 60 * 1000));
}

function pendingRecordingState(start) {
  return new Date(start).getTime() > Date.now() ? 'planned' : 'recorded';
}

function pendingEvent(payload, start, end, title = payload.title, clientEventId = payload.clientEventId) {
  return {
    id: clientEventId || `pending-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    etag: null,
    title,
    start,
    end,
    isAllDay: false,
    color: colorForPendingEvent(payload),
    colorId: payload.colorId === 'default' ? null : (payload.colorId || null),
    recordingState: pendingRecordingState(start),
    pending: true
  };
}

function beginOptimisticMutation(payload) {
  const operationDate = payload.date;
  const destinationDate = payload.destinationDate || operationDate;
  const operationView = timelineView(operationDate);
  const destinationView = timelineView(destinationDate);
  if (!operationView || !destinationView) return { rollback() {} };

  const changedViews = new Map([
    [operationDate, operationView],
    [destinationDate, destinationView]
  ]);
  const addedEvents = [];
  const priorEvents = new Map();
  const removedEvents = [];
  const target = state.moveMode?.event || state.conflictEvent || state.eventTarget;
  const trackView = (date, view) => {
    if (view) changedViews.set(date, view);
    return view;
  };
  const viewsContainingEvent = (eventId) => state.timelineDates.flatMap((date) => {
    const view = timelineView(date);
    return view?.items.some((event) => event.id === eventId) ? [{ date, view }] : [];
  });
  const viewsOverlappingRange = (start, end) => {
    const rangeStart = new Date(start).getTime();
    const rangeEnd = new Date(end).getTime();
    return state.timelineDates.flatMap((date) => {
      const view = timelineView(date);
      const dayStart = new Date(dateTimeAt(date, '00:00')).getTime();
      const dayEnd = new Date(dateTimeAt(shiftDate(date, 1), '00:00')).getTime();
      return view && dayStart < rangeEnd && dayEnd > rangeStart ? [{ date, view }] : [];
    });
  };
  const saveEvent = (event, view = operationView, date = operationDate) => {
    const key = `${date}:${event?.id || ''}`;
    if (event && !priorEvents.has(key)) priorEvents.set(key, { view, date, event: { ...event } });
    return event;
  };
  const eventById = (eventId) => operationView.items.find((event) => event.id === eventId);
  const addEvent = (event, view = operationView, date = operationDate) => {
    trackView(date, view);
    addedEvents.push({ view, date, eventId: event.id });
    view.items.push(event);
    return event;
  };
  const replaceEvent = (event, patch) => {
    if (!event) return null;
    saveEvent(event);
    Object.assign(event, patch, { pending: true });
    return event;
  };
  const removeEvent = (event, view = operationView, date = operationDate) => {
    if (!event) return;
    const index = view.items.findIndex((item) => item.id === event.id);
    if (index < 0) return;
    trackView(date, view);
    removedEvents.push({ view, date, index, event: { ...event } });
    pendingDeletedIdsForDate(date).add(event.id);
    view.items = view.items.filter((item) => item.id !== event.id);
  };
  const sourceStart = dateTimeAt(payload.date, payload.startTime);
  const sourceEnd = addMinutesToDateTime(sourceStart, SLOT_MINUTES * (payload.slotCount || 1));

  if (payload.action === 'create' || payload.action === 'parallel') {
    addEvent(pendingEvent(payload, sourceStart, sourceEnd));
  } else if (payload.action === 'delete') {
    removeEvent(eventById(payload.eventId) || target);
  } else if (payload.action === 'set_color') {
    replaceEvent(eventById(payload.eventId) || target, {
      color: calendarColorForId(payload.colorId),
      colorId: payload.colorId === 'default' ? null : payload.colorId
    });
  } else if (payload.action === 'update' || payload.action === 'rename') {
    const event = eventById(payload.eventId) || target;
    replaceEvent(event, {
      title: payload.title,
      ...(payload.action === 'update' ? { color: colorForPendingEvent(payload) } : {}),
      recordingState: pendingRecordingState(event?.start)
    });
  } else if (payload.action === 'replace') {
    replaceEvent(eventById(payload.eventId) || target, {
      title: payload.title,
      start: sourceStart,
      end: sourceEnd,
      color: colorForPendingEvent(payload),
      recordingState: pendingRecordingState(sourceStart)
    });
  } else if (payload.action === 'move' || payload.action === 'relocate') {
    const event = eventById(payload.eventId) || target;
    const destinationStart = dateTimeAt(destinationDate, payload.moveStartTime);
    const duration = Math.max(1, eventDurationMinutes(event));
    const movedPatch = {
      start: destinationStart,
      end: addMinutesToDateTime(destinationStart, duration),
      recordingState: pendingRecordingState(destinationStart)
    };
    if (event) {
      for (const source of viewsContainingEvent(event.id)) removeEvent(event, source.view, source.date);
      for (const destination of viewsOverlappingRange(movedPatch.start, movedPatch.end)) {
        addEvent({ ...event, ...movedPatch, pending: true }, destination.view, destination.date);
      }
    }
    if (payload.action === 'move') addEvent(pendingEvent(payload, sourceStart, sourceEnd, payload.title, payload.createdClientEventId));
  } else if (payload.action === 'adjust_duration') {
    const event = eventById(payload.eventId) || target;
    replaceEvent(event, {
      end: addMinutesToDateTime(event?.start, payload.durationMinutes),
      recordingState: pendingRecordingState(event?.start)
    });
  } else if (payload.action === 'extend_lesson_60') {
    const event = eventById(payload.eventId) || target;
    const startMinute = dateTimeToMinutes(payload.date, event?.start) % 60;
    const extendsAfter = startMinute === 0 || startMinute === 30;
    replaceEvent(event, {
      start: extendsAfter ? event?.start : addMinutesToDateTime(event?.start, -15),
      end: extendsAfter ? addMinutesToDateTime(event?.end, 15) : event?.end,
      recordingState: pendingRecordingState(extendsAfter ? event?.start : addMinutesToDateTime(event?.start, -15))
    });
  }

  for (const [date, view] of changedViews) {
    view.mutationSummary = {
      ...(view.mutationSummary || {}),
      pending: Number(view.mutationSummary?.pending || 0) + 1
    };
    capturePendingTimelineChanges(date, view);
  }
  renderTimeline();
  renderRecordStatus();

  return {
    rollback() {
      for (const added of addedEvents) {
        added.view.items = added.view.items.filter((event) => event.id !== added.eventId);
      }
      for (const { view, event: prior } of priorEvents.values()) {
        const index = view.items.findIndex((event) => event.id === prior.id);
        if (index >= 0) view.items[index] = prior;
        else view.items.push(prior);
      }
      for (const removed of removedEvents) {
        pendingDeletedIdsForDate(removed.date).delete(removed.event.id);
        if (!removed.view.items.some((event) => event.id === removed.event.id)) {
          removed.view.items.splice(Math.min(removed.index, removed.view.items.length), 0, removed.event);
        }
      }
      for (const [date, view] of changedViews) {
        view.mutationSummary = {
          ...(view.mutationSummary || {}),
          pending: Math.max(0, Number(view.mutationSummary?.pending || 0) - 1)
        };
        capturePendingTimelineChanges(date, view);
      }
      renderTimeline();
      renderRecordStatus();
    }
  };
}

async function enqueueCalendarMutation(payload, action) {
  try {
    const queued = await request('/api/calendar/resolve', { method: 'POST', body: JSON.stringify(payload) });
    registerQueuedCalendarMutation(queued.jobId, action);
  } catch (error) {
    calendarMutationFailureDetails.push(error.message || '큐에 저장하지 못했습니다.');
    calendarMutationReconciliationNeeded = true;
  } finally {
    calendarMutationSubmissionCount = Math.max(0, calendarMutationSubmissionCount - 1);
    scheduleCalendarMutationReview(250);
  }
}

function resolveSchedule(action) {
  const operationDate = state.moveMode?.date || state.selection?.date || state.date;
  const sourceIndex = state.moveMode?.sourceIndex ?? state.selection.index;
  const payload = {
    action,
    date: operationDate,
    startTime: timeForSlot(sourceIndex),
    title: state.pendingTitle || state.eventTarget?.title || '',
    categoryId: state.pendingCategoryId || undefined,
    colorId: state.pendingColorId,
    travel: state.pendingTravel || undefined,
    futureAcknowledged: state.futureAcknowledged === true
  };
  if (['replace', 'move', 'relocate', 'update', 'rename', 'delete', 'set_color', 'adjust_duration', 'extend_lesson_60'].includes(action)) {
    const targetEvent = state.moveMode?.event || state.conflictEvent || state.eventTarget;
    payload.eventId = targetEvent?.id;
    payload.etag = targetEvent?.etag;
  }
  if (['move', 'relocate'].includes(action)) {
    payload.moveStartTime = timeForSlot(state.moveMode.destinationIndex);
    payload.destinationDate = state.moveMode?.destinationDate || operationDate;
  }
  if (action === 'adjust_duration') payload.durationMinutes = state.durationMinutes;
  if (action === 'create' || action === 'parallel') {
    payload.clientEventId = nextPendingEventId();
    if (action === 'create' && selectionSpan() > 1) payload.slotCount = selectionSpan();
  }
  if (action === 'move') payload.createdClientEventId = nextPendingEventId();
  lastResolvePayload = payload;
  markCalendarMutationIntent();
  beginOptimisticMutation(payload);
  closePicker();
  setAppMessage('');
  void enqueueCalendarMutation(payload, action);
}

function nextPendingEventId() {
  const id = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `pending-${id}`;
}

function markCalendarMutationIntent() {
  calendarMutationLastInputAt = Date.now();
  calendarMutationReviewGeneration += 1;
  calendarMutationSubmissionCount += 1;
  calendarMutationReconciliationNeeded = true;
}

function scheduleCalendarMutationReview(delay = CALENDAR_MUTATION_POLL_MS) {
  if (calendarMutationReviewTimer) window.clearTimeout(calendarMutationReviewTimer);
  calendarMutationReviewTimer = window.setTimeout(() => {
    calendarMutationReviewTimer = null;
    void reviewCalendarMutationQueue();
  }, Math.max(0, delay));
}

function registerQueuedCalendarMutation(jobId, action) {
  if (!jobId) return;
  queuedCalendarMutationJobs.set(jobId, { action });
  calendarMutationReconciliationNeeded = true;
  scheduleCalendarMutationReview(250);
}

async function fetchQueuedCalendarMutationJobs(jobIds) {
  const jobs = [];
  for (let index = 0; index < jobIds.length; index += 40) {
    const ids = jobIds.slice(index, index + 40);
    const result = await request(`/api/calendar/jobs?ids=${encodeURIComponent(ids.join(','))}`);
    jobs.push(...(result.jobs || []));
  }
  return jobs;
}

async function reconcileQueuedCalendarMutations() {
  const generation = calendarMutationReviewGeneration;
  clearPendingTimelineChanges();
  const refreshed = await loadDay({
    preserveScroll: true,
    preservePending: false,
    shouldApply: () => (
      calendarMutationReviewGeneration === generation &&
      calendarMutationSubmissionCount === 0 &&
      queuedCalendarMutationJobs.size === 0
    )
  });
  if (!refreshed || calendarMutationReviewGeneration !== generation || calendarMutationSubmissionCount || queuedCalendarMutationJobs.size) return false;

  const failures = calendarMutationFailureDetails;
  const completedCount = calendarMutationCompletedCount;
  calendarMutationFailureDetails = [];
  calendarMutationCompletedCount = 0;
  calendarMutationReconciliationNeeded = false;
  if (failures.length) {
    const message = failures.length === 1
      ? `캘린더 반영에 실패했어요. ${failures[0]}`
      : `캘린더 반영 실패 ${failures.length}건`;
    setAppMessage(message, 'error');
  } else if (completedCount) {
    setAppMessage('캘린더에 반영했어요.');
  }
  return true;
}

async function reviewCalendarMutationQueue() {
  if (calendarMutationReviewRunning) {
    scheduleCalendarMutationReview(CALENDAR_MUTATION_POLL_MS);
    return;
  }
  if (calendarMutationSubmissionCount) {
    scheduleCalendarMutationReview(CALENDAR_MUTATION_POLL_MS);
    return;
  }
  if (!queuedCalendarMutationJobs.size && !calendarMutationReconciliationNeeded) return;
  calendarMutationReviewRunning = true;
  try {
    if (queuedCalendarMutationJobs.size) {
      const jobIds = [...queuedCalendarMutationJobs.keys()];
      const jobs = await fetchQueuedCalendarMutationJobs(jobIds);
      const jobsById = new Map(jobs.map((job) => [job.jobId, job]));
      for (const jobId of jobIds) {
        const job = jobsById.get(jobId);
        if (!job || job.status === 'pending' || job.status === 'processing') continue;
        queuedCalendarMutationJobs.delete(jobId);
        if (job.status === 'failed') {
          calendarMutationFailureDetails.push(job.error || '기록 상태에서 확인해 주세요.');
        } else if (job.status === 'succeeded') {
          calendarMutationCompletedCount += 1;
        }
      }
    }
    if (queuedCalendarMutationJobs.size) {
      scheduleCalendarMutationReview(CALENDAR_MUTATION_POLL_MS);
      return;
    }
    const quietFor = Date.now() - calendarMutationLastInputAt;
    if (quietFor < CALENDAR_MUTATION_QUIET_MS) {
      scheduleCalendarMutationReview(CALENDAR_MUTATION_QUIET_MS - quietFor);
      return;
    }
    if (calendarMutationReconciliationNeeded && !(await reconcileQueuedCalendarMutations())) {
      scheduleCalendarMutationReview(CALENDAR_MUTATION_POLL_MS);
    }
  } catch (error) {
    console.warn(`Calendar mutation queue status check failed: ${error.message}`);
    scheduleCalendarMutationReview(CALENDAR_MUTATION_POLL_MS * 2);
  } finally {
    calendarMutationReviewRunning = false;
  }
}

function selectSlot(index, date = state.date, options = {}) {
  if (!Number.isInteger(index) || index < 0 || index >= SLOT_COUNT) return;
  if (!timelineView(date)) return;
  markTimelineInteraction();
  if (date !== state.date) focusTimelineDate(date);
  if (state.moveMode?.stage === 'pick-destination') {
    const destinationIndex = Math.min(maximumStartSlot(state.moveMode.event, date), index);
    if (!canMoveToTarget(state.moveMode.event, date, destinationIndex)) {
      setAppMessage('24시간 이하의 일정만 옮길 수 있어요.', 'error');
      return;
    }
    state.selection = { date, index: destinationIndex };
    state.moveMode.destinationIndex = destinationIndex;
    state.moveMode.destinationDate = date;
    resolveSchedule(state.moveMode.direct ? 'relocate' : 'move');
    return;
  }
  state.selection = { date, index };
  state.category = null;
  state.pendingTitle = null;
  state.pendingCategoryId = null;
  state.pendingColorId = undefined;
  state.pendingTravel = null;
  state.travelOrigin = null;
  state.conflictEvent = null;
  state.eventTarget = null;
  state.eventAction = null;
  state.durationMinutes = null;
  state.futureWarning = null;
  state.futureAcknowledged = false;
  renderSelection();
  if (!options.silent) renderPicker();
}

function selectExistingEvent(event, date = state.date) {
  markTimelineInteraction();
  if (date !== state.date) focusTimelineDate(date);
  const interval = dayEventInterval(event, date);
  state.selection = { date, index: interval ? Math.floor(interval.start / SLOT_MINUTES) : 0 };
  state.category = null;
  state.pendingTitle = null;
  state.pendingCategoryId = null;
  state.pendingColorId = undefined;
  state.pendingTravel = null;
  state.travelOrigin = null;
  state.conflictEvent = null;
  state.eventTarget = event;
  state.eventAction = 'menu';
  state.durationMinutes = null;
  state.futureWarning = null;
  state.futureAcknowledged = false;
  renderSelection();
  renderPicker();
}

async function loadDay({ preserveScroll = false, preservePending = true, shouldApply = () => true, focusDate = state.date, dates = null, scrollTop = null, scrollToFocus = !preserveScroll } = {}) {
  resetTimelineBoundaryIntent();
  const requestedDates = normalizedTimelineDates(
    dates ?? (preserveScroll && state.timelineDates.length ? state.timelineDates : initialTimelineDates(focusDate)),
    focusDate
  );
  const loadGeneration = ++timelineLoadGeneration;
  const interactionGeneration = timelineInteractionGeneration;
  const scrollGeneration = timelineScrollGeneration;
  const requestedProfileGeneration = profileLoadGeneration;
  if (!state.status?.owner) {
    state.timelineDates = requestedDates;
    state.timelineViews = new Map();
    state.date = focusDate;
    state.view = null;
    renderTimeline();
    if (Number.isFinite(scrollTop)) setProgrammaticTimelineScroll(scrollTop);
    else if (!preserveScroll && scrollToFocus) scrollToFocusedDate();
    headerStatus.textContent = '연결 후 일정을 불러옵니다';
    return false;
  }
  try {
    const priorScrollTop = timelineScroll.scrollTop;
    headerStatus.textContent = '불러오는 중';
    const results = await Promise.all(requestedDates.map(async (date) => [
      date,
      hideSleepMemos(await request(`/api/calendar/events?date=${encodeURIComponent(date)}`))
    ]));
    if (loadGeneration !== timelineLoadGeneration || interactionGeneration !== timelineInteractionGeneration || scrollGeneration !== timelineScrollGeneration || !shouldApply()) {
      renderMissingIntervals();
      return false;
    }
    const priorViews = state.timelineViews;
    const profile = results.find(([, view]) => view?.profile)?.[1]?.profile;
    if (profile && requestedProfileGeneration === profileLoadGeneration) state.profile = profile;
    const loadedViews = new Map(results.map(([date, view]) => [date, preservePending ? mergePendingTimelineChanges(date, view, priorViews.get(date)) : view]));
    state.timelineDates = requestedDates;
    state.timelineViews = loadedViews;
    state.date = focusDate;
    state.view = timelineView(focusDate);
    renderTimeline();
    if (Number.isFinite(scrollTop)) setProgrammaticTimelineScroll(scrollTop);
    else if (preserveScroll) setProgrammaticTimelineScroll(priorScrollTop);
    else if (isToday(focusDate)) scrollToCurrentTime();
    else if (scrollToFocus) scrollToFocusedDate();
    renderRecordStatus();
    return true;
  } catch (error) {
    if (loadGeneration !== timelineLoadGeneration || interactionGeneration !== timelineInteractionGeneration || scrollGeneration !== timelineScrollGeneration || !shouldApply()) return false;
    state.timelineDates = requestedDates;
    state.timelineViews = new Map();
    state.date = focusDate;
    state.view = null;
    renderTimeline();
    if (requiresCalendarReconnect(error)) {
      showCalendarReconnectRecovery(error);
      return false;
    }
    headerStatus.textContent = '일정을 불러오지 못했어요';
    setAppMessage(error.message, 'error');
    return false;
  }
}

function renderConnectionState() {
  const status = state.status;
  renderDateCaption();
  renderDateCaptionSetting();
  const canChangeAutoLessonExtension = Boolean(status?.connected && status.authenticated && status.writable);
  if (autoLessonExtensionSetting) autoLessonExtensionSetting.hidden = !canChangeAutoLessonExtension;
  if (autoLessonExtensionToggle) {
    autoLessonExtensionToggle.disabled = !canChangeAutoLessonExtension;
    autoLessonExtensionToggle.checked = status?.autoExtendPastLessons !== false;
  }
  renderExperimentSettings(canChangeAutoLessonExtension);
  googleConnectButton.hidden = true;
  googleDisconnectButton.hidden = true;
  renderCalendarSelector();
  renderCalendarPatternAnalysis();
  if (!status?.configured || !status.authenticated || !status.connected) return;
  googleDisconnectButton.hidden = false;
}

function renderExperimentSettings(available) {
  const topic = state.status?.ntfyTopic || '';
  const show = Boolean(available && topic);
  if (notificationTestSetting) notificationTestSetting.hidden = !show;
  if (notificationTestStatus) notificationTestStatus.textContent = show ? `휴대폰 알림은 ntfy 앱으로 받아요. 구독 주소: ntfy.sh/${topic}` : '';
  if (notificationTestButton) notificationTestButton.href = show ? `ntfy://ntfy.sh/${encodeURIComponent(topic)}` : '#';
}

function canEditDateCaption() {
  return Boolean(state.status?.authenticated && state.status?.connected);
}

function renderDateCaptionSetting() {
  const available = canEditDateCaption();
  if (dateCaptionSetting) dateCaptionSetting.hidden = !available;
  if (!dateCaptionInput || !dateCaptionSave) return;
  dateCaptionInput.disabled = !available;
  dateCaptionSave.disabled = !available;
  if (document.activeElement !== dateCaptionInput) dateCaptionInput.value = normalizedDateCaption(state.status?.dateCaption);
}

async function updateDateCaption(event) {
  event.preventDefault();
  if (!canEditDateCaption() || !dateCaptionInput || !dateCaptionSave) return;
  const dateCaptionValue = normalizedDateCaption(dateCaptionInput.value);
  if ([...dateCaptionValue].length > 80) {
    setAppMessage('날짜 아래 문구는 80자 이내로 입력해 주세요.', 'error');
    return;
  }
  dateCaptionInput.disabled = true;
  dateCaptionSave.disabled = true;
  try {
    const result = await request('/api/settings/date-caption', {
      method: 'PUT',
      body: JSON.stringify({ dateCaption: dateCaptionValue })
    });
    state.status = { ...(state.status || {}), dateCaption: result.dateCaption || '' };
    dateCaptionInput.value = state.status.dateCaption;
    renderDateCaption();
    setAppMessage(state.status.dateCaption ? '날짜 아래 문구를 저장했어요.' : '날짜 아래 문구를 지웠어요.');
  } catch (error) {
    setAppMessage(error.message, 'error');
  } finally {
    renderDateCaptionSetting();
  }
}

function canSelectCalendar() {
  return Boolean(
    state.status?.authenticated
    && state.status?.connected
    && state.status?.writable
    && !profileAnalysisIsActive()
  );
}

function profileAnalysisIsActive() {
  return ['pending', 'processing'].includes(state.status?.profileAnalysis?.status);
}

function canAnalyzeCalendarPattern() {
  return Boolean(
    state.status?.authenticated
    && state.status?.connected
    && state.status?.writable
    && state.status?.onboarding?.state === 'ready'
  );
}

function renderCalendarPatternAnalysis() {
  if (!calendarPatternAnalysisButton) return;
  const available = canAnalyzeCalendarPattern();
  const active = profileAnalysisIsActive();
  calendarPatternAnalysisButton.hidden = !available;
  calendarPatternAnalysisButton.disabled = !available || active;
  calendarPatternAnalysisButton.textContent = active ? '분석 중…' : '내 캘린더 패턴 분석';
}

function closeCalendarSelector() {
  if (!calendarSelectorList || !calendarSelectorToggle) return;
  calendarSelectorList.hidden = true;
  calendarSelectorToggle.setAttribute('aria-expanded', 'false');
}

function renderCalendarSelectorList() {
  if (!calendarSelectorList) return;
  calendarSelectorList.replaceChildren();
  if (state.calendarSelectorLoading) {
    const loading = document.createElement('p');
    loading.className = 'calendar-selector-empty';
    loading.textContent = '불러오는 중';
    calendarSelectorList.append(loading);
    return;
  }
  const calendars = Array.isArray(state.calendarOptions) ? state.calendarOptions : [];
  if (!calendars.length) {
    const empty = document.createElement('p');
    empty.className = 'calendar-selector-empty';
    empty.textContent = '선택할 캘린더가 없어요';
    calendarSelectorList.append(empty);
    return;
  }
  for (const calendar of calendars) {
    const option = document.createElement('button');
    option.type = 'button';
    option.className = 'calendar-selector-option';
    option.setAttribute('role', 'option');
    option.setAttribute('aria-selected', String(calendar.id === state.status?.calendarId));
    option.disabled = state.calendarSelectorChanging;
    option.textContent = calendar.name;
    option.addEventListener('click', () => { void updateSelectedCalendar(calendar); });
    calendarSelectorList.append(option);
  }
}

function renderCalendarSelector() {
  if (!calendarSelector || !calendarSelectorToggle || !calendarSelectedName || !calendarSelectorList) return;
  const selectable = canSelectCalendar();
  calendarSelector.hidden = !selectable;
  if (!selectable) {
    closeCalendarSelector();
    return;
  }
  calendarSelectedName.textContent = state.status?.calendarName || '캘린더 선택';
  calendarSelectorToggle.disabled = state.calendarSelectorChanging;
  if (!calendarSelectorList.hidden) renderCalendarSelectorList();
}

async function loadCalendarOptions() {
  state.calendarSelectorLoading = true;
  renderCalendarSelector();
  try {
    const result = await request('/api/settings/calendars');
    state.calendarOptions = Array.isArray(result.calendars) ? result.calendars : [];
    state.status = {
      ...(state.status || {}),
      calendarId: result.calendarId || state.status?.calendarId || null,
      calendarName: result.calendarName || state.status?.calendarName || null
    };
  } catch (error) {
    closeCalendarSelector();
    if (requiresCalendarReconnect(error)) showCalendarReconnectRecovery(error);
    else setAppMessage(error.message, 'error');
  } finally {
    state.calendarSelectorLoading = false;
    renderCalendarSelector();
  }
}

function openCalendarSelector() {
  if (!canSelectCalendar() || !calendarSelectorList || !calendarSelectorToggle) return;
  calendarSelectorList.hidden = false;
  calendarSelectorToggle.setAttribute('aria-expanded', 'true');
  renderCalendarSelectorList();
  if (!state.calendarOptions && !state.calendarSelectorLoading) void loadCalendarOptions();
}

async function updateSelectedCalendar(calendar) {
  const calendarId = typeof calendar?.id === 'string' ? calendar.id : '';
  if (!calendarId || state.calendarSelectorChanging) return;
  if (calendarId === state.status?.calendarId) {
    closeCalendarSelector();
    return;
  }
  state.calendarSelectorChanging = true;
  renderCalendarSelector();
  try {
    const result = await request('/api/settings/calendar', {
      method: 'POST',
      body: JSON.stringify({ calendarId })
    });
    state.status = {
      ...(state.status || {}),
      calendarId: result.calendarId,
      calendarName: result.calendarName
    };
    closeCalendarSelector();
    state.selection = null;
    closePicker();
    clearPendingTimelineChanges();
    markTimelineInteraction();
    const loaded = await loadDay({
      focusDate: state.date,
      dates: initialTimelineDates(state.date),
      preservePending: false
    });
    if (loaded) setAppMessage('캘린더를 바꿨어요.');
  } catch (error) {
    if (requiresCalendarReconnect(error)) showCalendarReconnectRecovery(error);
    else setAppMessage(error.message, 'error');
  } finally {
    state.calendarSelectorChanging = false;
    renderCalendarSelector();
  }
}

function scheduleProfileAnalysisPoll() {
  window.clearTimeout(profileAnalysisPollTimer);
  if (!profileAnalysisIsActive()) return;
  profileAnalysisPollTimer = window.setTimeout(() => {
    void refreshCalendarPatternAnalysis();
  }, 2000);
}

async function refreshCalendarPatternAnalysis() {
  try {
    const result = await request('/api/settings/profile-analysis');
    const profileAnalysis = result.profileAnalysis || null;
    state.status = { ...(state.status || {}), profileAnalysis };
    renderConnectionState();
    if (profileAnalysisIsActive()) {
      scheduleProfileAnalysisPoll();
      return;
    }
    if (profileAnalysis?.status === 'succeeded' && profileAnalysis.jobId !== handledProfileAnalysisJobId) {
      handledProfileAnalysisJobId = profileAnalysis.jobId;
      profileLoadGeneration += 1;
      state.profile = await request('/api/settings/quick-categories');
      closePicker();
      setAppMessage('빠른 등록을 새 패턴으로 바꿨어요.');
      return;
    }
    if (profileAnalysis?.status === 'failed' && profileAnalysis.jobId !== handledProfileAnalysisJobId) {
      handledProfileAnalysisJobId = profileAnalysis.jobId;
      setAppMessage(profileAnalysis.error || '캘린더 패턴을 분석하지 못했어요.', 'error');
    }
  } catch (error) {
    if (requiresCalendarReconnect(error)) showCalendarReconnectRecovery(error);
    else setAppMessage(error.message, 'error');
  }
}

async function startCalendarPatternAnalysis() {
  if (!canAnalyzeCalendarPattern() || profileAnalysisIsActive()) return;
  if (!window.confirm('일정 빠른 등록 내용이 변경될 수 있습니다. 계속하시겠습니까?')) return;
  const previousAnalysis = state.status?.profileAnalysis || null;
  profileLoadGeneration += 1;
  state.status = { ...(state.status || {}), profileAnalysis: { status: 'pending' } };
  closePicker();
  renderConnectionState();
  try {
    const result = await request('/api/settings/profile-analysis', { method: 'POST' });
    state.status = { ...(state.status || {}), profileAnalysis: result.profileAnalysis || null };
    handledProfileAnalysisJobId = null;
    renderConnectionState();
    setAppMessage('캘린더 패턴을 분석 중이에요.');
    scheduleProfileAnalysisPoll();
  } catch (error) {
    state.status = { ...(state.status || {}), profileAnalysis: previousAnalysis };
    renderConnectionState();
    if (requiresCalendarReconnect(error)) showCalendarReconnectRecovery(error);
    else setAppMessage(error.message, 'error');
  }
}

function notificationCapabilityText() {
  if (!('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window)) return '이 기기에서는 웹 푸시를 사용할 수 없어요.';
  if (Notification.permission === 'granted') return '기기 알림: 허용됨';
  if (Notification.permission === 'denied') return '기기 알림: 차단됨';
  return '기기 알림: 권한 필요';
}

function vapidKeyBytes(base64UrlValue) {
  const padding = '='.repeat((4 - (base64UrlValue.length % 4)) % 4);
  const value = (base64UrlValue + padding).replace(/-/g, '+').replace(/_/g, '/');
  const decoded = window.atob(value);
  return Uint8Array.from(decoded, (character) => character.charCodeAt(0));
}

async function registerNotificationWorker() {
  if (!('serviceWorker' in navigator)) throw new Error('이 브라우저는 기기 알림을 지원하지 않습니다.');
  const registration = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
  return navigator.serviceWorker.ready || registration;
}

async function subscribeDevicePush() {
  if (!('Notification' in window) || !('PushManager' in window)) {
    throw new Error('이 브라우저는 기기 알림을 지원하지 않습니다.');
  }
  let permission = Notification.permission;
  if (permission === 'default') permission = await Notification.requestPermission();
  if (permission !== 'granted') throw new Error('갤럭시의 Time 알림 권한을 허용해 주세요.');

  const registration = await registerNotificationWorker();
  const key = await request('/api/notifications/vapid-key');
  let subscription = await registration.pushManager.getSubscription();
  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: vapidKeyBytes(key.publicKey)
    });
  }
  await request('/api/notifications/subscribe', {
    method: 'POST',
    body: JSON.stringify(subscription.toJSON())
  });
}

async function runNotificationTest() {
  if (!notificationTestButton) return;
  notificationTestButton.disabled = true;
  try {
    await subscribeDevicePush();
    const serverResult = await request('/api/settings/notification-test', { method: 'POST' });
    const result = serverResult.devicePushAccepted ? '기기 알림 테스트 전송됨' : '기기 알림 확인 필요';
    notificationTestMessage = result;
    if (notificationTestStatus) notificationTestStatus.textContent = result;
    setAppMessage(result);
  } catch (error) {
    notificationTestMessage = error.message;
    if (notificationTestStatus) notificationTestStatus.textContent = error.message;
    setAppMessage(error.message, 'error');
  } finally {
    notificationTestButton.disabled = false;
  }
}

async function updateAutoLessonExtensionSetting() {
  if (!autoLessonExtensionToggle) return;
  const enabled = autoLessonExtensionToggle.checked;
  autoLessonExtensionToggle.disabled = true;
  try {
    const result = await request('/api/settings/auto-lesson-extension', {
      method: 'POST',
      body: JSON.stringify({ enabled })
    });
    state.status = { ...state.status, autoExtendPastLessons: result.autoExtendPastLessons };
    autoLessonExtensionToggle.checked = result.autoExtendPastLessons;
    setAppMessage(result.autoExtendPastLessons ? '수업 자동 변경을 켰어요.' : '수업 자동 변경을 껐어요.');
  } catch (error) {
    autoLessonExtensionToggle.checked = state.status?.autoExtendPastLessons !== false;
    setAppMessage(error.message, 'error');
  } finally {
    autoLessonExtensionToggle.disabled = false;
  }
}

function showOnboarding() {
  document.body.classList.add('onboarding-mode');
  closePicker();
}

function showTimeline() {
  document.body.classList.remove('onboarding-mode');
}

function profileLeaves(items, result = []) {
  for (const item of items || []) {
    if (item.title || !item.children?.length) result.push(item);
    if (item.children?.length) profileLeaves(item.children, result);
  }
  return result;
}

function onboardingButton(label, onClick, className = 'onboarding-primary') {
  const button = document.createElement('button');
  button.type = 'button'; button.className = className; button.textContent = label; button.addEventListener('click', onClick); return button;
}

function renderOnboarding() {
  if (!onboarding) return;
  onboarding.replaceChildren();
  const card = document.createElement('section'); card.className = 'onboarding-card';
  const stage = state.status?.onboarding?.state || (apiConnection() ? 'retry' : 'setup');
  if (stage === 'retry') {
    const message = document.createElement('p'); message.textContent = '연결 서버에 닿지 못했어요.';
    card.append(message, onboardingButton('다시 시도', () => void refreshConnectionState()));
  } else if (stage === 'setup') {
    const setup = document.createElement('form'); setup.className = 'onboarding-setup';
    const copy = document.createElement('p'); copy.textContent = 'Apps Script에서 받은 연결 링크를 이 기기에서 한 번 열거나, 아래에 붙여넣어 주세요.';
    const input = document.createElement('input'); input.type = 'text'; input.autocomplete = 'off'; input.spellcheck = false; input.placeholder = '연결 링크'; input.setAttribute('aria-label', '연결 링크');
    const submit = onboardingButton('연결', () => undefined); submit.type = 'submit';
    setup.addEventListener('submit', async (event) => {
      event.preventDefault();
      try { saveApiConnection(input.value); await refreshConnectionState(); } catch (error) { setAppMessage(error.message, 'error'); }
    });
    setup.append(copy, input, submit);
    card.append(setup);
  } else if (stage === 'sign_in') {
    const button = onboardingButton('Google로 로그인', () => window.location.assign('/api/auth/google'));
    button.innerHTML = '<span class="onboarding-google-mark" aria-hidden="true">G</span>Google로 로그인';
    card.append(button);
  } else if (stage === 'connect') {
    card.append(onboardingButton('캘린더 연동하기', () => window.location.assign('/api/google/connect')));
  } else if (stage === 'analyzing') {
    const message = document.createElement('p'); message.textContent = '그동안의 일정을 분석 중입니다…\n약 1분 정도 소요됩니다.'; message.style.whiteSpace = 'pre-line'; card.append(message);
    window.clearTimeout(renderOnboarding.pollTimer);
    renderOnboarding.pollTimer = window.setTimeout(() => void refreshConnectionState({ quiet: true }), 2200);
  } else if (stage === 'review') {
    const review = document.createElement('div'); review.className = 'onboarding-review';
    const copy = document.createElement('p'); copy.className = 'onboarding-review-copy'; copy.textContent = '빠른 등록을 이렇게 정리했어요.\n나중에 설정에서 바꿀 수 있어요.'; copy.style.whiteSpace = 'pre-line'; review.append(copy);
    const leaves = profileLeaves(state.profile?.categories || []);
    const groups = new Map();
    for (const item of leaves) { const key = categoryColorId(item); if (!groups.has(key)) groups.set(key, []); groups.get(key).push(item); }
    for (const [colorId, items] of groups) {
      const group = document.createElement('div'); group.className = 'onboarding-color-group';
      for (const item of items.slice(0, 24)) { const chip = document.createElement('span'); chip.className = 'onboarding-category-chip'; chip.style.background = colorForCategory({ colorId }); chip.textContent = item.title || item.label; group.append(chip); }
      review.append(group);
    }
    card.append(review, onboardingButton('시작', async () => { try { await request('/api/onboarding/complete', { method: 'POST' }); await refreshConnectionState(); } catch (error) { setAppMessage(error.message, 'error'); } }, 'onboarding-primary onboarding-start'));
  } else if (stage === 'failed') {
    const message = document.createElement('p'); message.textContent = '일정 분석을 다시 시작해 주세요.'; card.append(message, onboardingButton('캘린더 연동하기', () => window.location.assign('/api/google/connect')));
  }
  onboarding.append(card);
}

async function refreshConnectionState({ quiet = false } = {}) {
  try {
    state.status = await request('/api/google/status');
    renderConnectionState();
    scheduleProfileAnalysisPoll();
    const stage = state.status?.onboarding?.state;
    if (stage === 'ready') {
      window.clearTimeout(renderOnboarding.pollTimer);
      showTimeline();
      await loadDay();
      return;
    }
    if (state.status?.authenticated && state.status?.connected) state.profile = await request('/api/onboarding/profile').catch(() => null);
    showOnboarding(); renderOnboarding();
  } catch (error) {
    state.status = null; renderConnectionState(); showOnboarding(); renderOnboarding();
    if (!quiet) setAppMessage('연결 상태를 확인할 수 없습니다.', 'error');
  }
}

function minuteLabel(minutes) {
  const safeMinutes = Math.max(0, Math.min(24 * 60, Math.round(minutes)));
  return `${String(Math.floor(safeMinutes / 60)).padStart(2, '0')}:${String(safeMinutes % 60).padStart(2, '0')}`;
}

function renderRecordStatus() {
  if (!recordStatus) return;
  if (!state.status?.connected || !state.status.owner || !state.view) {
    recordStatus.textContent = '새로운 알림이 없어요';
    updateNotificationUnreadIndicator();
    return;
  }

  const mutationSummary = state.view.mutationSummary || {};
  const activeMutations = Number(mutationSummary.pending || 0) + Number(mutationSummary.processing || 0);
  const failures = recentMutationFailures();
  if (failures.length) {
    recordStatus.replaceChildren();
    for (const failure of failures) {
      const item = document.createElement('article');
      item.className = 'notification-item';
      const title = document.createElement('strong');
      title.className = 'notification-title';
      title.textContent = failure.title || '일정';
      const meta = document.createElement('span');
      meta.className = 'notification-meta';
      meta.textContent = [notificationAge(failure.completedAt || failure.createdAt), failure.error || '캘린더 반영 실패']
        .filter(Boolean)
        .join(' · ');
      item.append(title, meta);
      recordStatus.append(item);
    }
    updateNotificationUnreadIndicator();
    return;
  }
  if (activeMutations > 0) {
    recordStatus.textContent = `반영 중 ${activeMutations}건`;
    updateNotificationUnreadIndicator();
    return;
  }

  const gaps = missingIntervals();
  const totalMinutes = gaps.reduce((total, gap) => total + (gap.end - gap.start), 0);
  if (!gaps.length) {
    recordStatus.textContent = '새로운 알림이 없어요';
    updateNotificationUnreadIndicator();
    return;
  }

  const activeGap = isToday() ? gaps.find((gap) => {
    const now = minutesNow();
    return now >= gap.start && now < gap.end;
  }) : null;
  if (activeGap) {
    recordStatus.textContent = `미기록 ${minuteLabel(activeGap.start)}부터`;
    updateNotificationUnreadIndicator();
    return;
  }

  recordStatus.textContent = `미기록 ${formatDuration(totalMinutes)}`;
  updateNotificationUnreadIndicator();
}

function slotFromPointer(event) {
  const canvas = timelineCanvas.getBoundingClientRect();
  const absoluteSlot = Math.max(0, Math.min(state.timelineDates.length * SLOT_COUNT - 1, Math.floor((event.clientY - canvas.top) / ROW_HEIGHT)));
  const dayIndex = Math.floor(absoluteSlot / SLOT_COUNT);
  return {
    date: state.timelineDates[dayIndex],
    index: absoluteSlot % SLOT_COUNT
  };
}

function maximumStartSlot(event, destinationDate = state.date) {
  const duration = Math.max(1, eventDurationMinutes(event));
  const sameDayLastStart = Math.max(0, Math.floor((24 * 60 - duration) / SLOT_MINUTES));
  if (duration > 24 * 60 || !timelineView(shiftDate(destinationDate, 1))) return sameDayLastStart;
  return SLOT_COUNT - 1;
}

function dragDestinationSlot(event, pointerEvent) {
  const destination = slotFromPointer(pointerEvent);
  return {
    date: destination.date,
    index: Math.min(maximumStartSlot(event, destination.date), destination.index)
  };
}

function resolveDirectEventMove() {
  const move = state.moveMode;
  if (!move?.event) return;
  resolveSchedule('relocate');
}

function beginDirectEventMove(event, sourceIndex, destinationIndex, sourceDate = state.date, destinationDate = sourceDate) {
  const safeDestinationIndex = Math.min(maximumStartSlot(event, destinationDate), destinationIndex);
  if (!canMoveToTarget(event, destinationDate, safeDestinationIndex)) {
    setAppMessage('24시간 이하의 일정만 옮길 수 있어요.', 'error');
    return;
  }
  state.selection = { date: destinationDate, index: safeDestinationIndex };
  state.category = null;
  state.pendingTitle = event.title;
  state.pendingCategoryId = null;
  state.pendingTravel = null;
  state.conflictEvent = null;
  state.eventTarget = event;
  state.eventAction = null;
  state.futureAcknowledged = false;
  state.moveMode = {
    stage: 'direct-destination',
    direct: true,
    event,
    date: sourceDate,
    destinationDate,
    sourceIndex,
    destinationIndex: safeDestinationIndex
  };
  if (destinationDate !== state.date) focusTimelineDate(destinationDate);
  renderSelection();
  if (requiresFutureLessonConfirmation(event)) {
    confirmFutureLessonAction('relocate', event);
    return;
  }
  resolveDirectEventMove();
}

function clearEventDrag() {
  if (!eventDragState) return;
  window.clearTimeout(eventDragState.holdTimer);
  eventDragState.block.classList.remove('is-dragging', 'is-drag-ready');
  if (eventDragState.block.hasPointerCapture?.(eventDragState.pointerId)) {
    eventDragState.block.releasePointerCapture?.(eventDragState.pointerId);
  }
  eventDragState = null;
}

function stopTimelineMomentum() {
  if (timelineMomentumFrame !== null) window.cancelAnimationFrame(timelineMomentumFrame);
  timelineMomentumFrame = null;
}

function flingTimeline(initialVelocity) {
  stopTimelineMomentum();
  let velocity = Math.max(-3, Math.min(3, initialVelocity || 0));
  if (Math.abs(velocity) < TIMELINE_FLING_MIN_VELOCITY) return;
  let previousTime = performance.now();
  const step = (now) => {
    const elapsed = Math.min(32, Math.max(1, now - previousTime));
    previousTime = now;
    const maximum = Math.max(0, timelineScroll.scrollHeight - timelineScroll.clientHeight);
    const current = timelineScroll.scrollTop;
    const next = Math.max(0, Math.min(maximum, current + velocity * elapsed));
    timelineScroll.scrollTop = next;
    velocity *= Math.pow(TIMELINE_FLING_FRICTION, elapsed / 16);
    if (Math.abs(velocity) < 0.025 || next === current) {
      timelineMomentumFrame = null;
      return;
    }
    timelineMomentumFrame = window.requestAnimationFrame(step);
  };
  timelineMomentumFrame = window.requestAnimationFrame(step);
}

function autoScrollTimelineForDrag(pointerEvent) {
  const bounds = timelineScroll.getBoundingClientRect();
  let delta = 0;
  if (pointerEvent.clientY < bounds.top + EVENT_DRAG_EDGE_SCROLL_ZONE) delta = -EVENT_DRAG_EDGE_SCROLL_STEP;
  else if (pointerEvent.clientY > bounds.bottom - EVENT_DRAG_EDGE_SCROLL_ZONE) delta = EVENT_DRAG_EDGE_SCROLL_STEP;
  if (!delta) return;

  const maximum = Math.max(0, timelineScroll.scrollHeight - timelineScroll.clientHeight);
  const nextScrollTop = Math.max(0, Math.min(maximum, timelineScroll.scrollTop + delta));
  if (nextScrollTop === timelineScroll.scrollTop) {
    timelineBoundaryUserGesture = false;
    timelineUserScrollDirection = Math.sign(delta);
    void extendTimelineAtBoundary(Math.sign(delta));
    return;
  }
  timelineBoundaryUserGesture = true;
  timelineUserScrollDirection = Math.sign(delta);
  timelineScroll.scrollTop = nextScrollTop;
}

function handleEventPointerDown(pointerEvent) {
  const block = pointerEvent.target.closest('[data-event-id]');
  if (!block || (pointerEvent.pointerType === 'mouse' && pointerEvent.button !== 0)) return;
  const date = block.dataset.day;
  const event = eventForDay(date, block.dataset.eventId);
  const interval = event ? dayEventInterval(event, date) : null;
  if (!event || !interval) return;
  if (date !== state.date) focusTimelineDate(date);
  stopTimelineMomentum();
  clearEventDrag();
  eventDragState = {
    event,
    block,
    pointerId: pointerEvent.pointerId,
    startY: pointerEvent.clientY,
    lastY: pointerEvent.clientY,
    startScrollTop: timelineScroll.scrollTop,
    lastScrollTop: timelineScroll.scrollTop,
    lastMoveAt: performance.now(),
    scrollVelocity: 0,
    date,
    sourceIndex: Math.floor(interval.start / SLOT_MINUTES),
    destinationIndex: Math.floor(interval.start / SLOT_MINUTES),
    destinationDate: date,
    dragging: false,
    scrolling: false,
    holdReady: false,
    holdTimer: null
  };
  block.setPointerCapture?.(pointerEvent.pointerId);
  eventDragState.holdTimer = window.setTimeout(() => {
    if (!eventDragState || eventDragState.pointerId !== pointerEvent.pointerId || eventDragState.scrolling) return;
    eventDragState.holdReady = true;
    block.classList.add('is-drag-ready');
    navigator.vibrate?.(12);
  }, EVENT_DRAG_HOLD_MS);
}

function handleEventPointerMove(pointerEvent) {
  const drag = eventDragState;
  if (!drag || drag.pointerId !== pointerEvent.pointerId) return;
  const distance = pointerEvent.clientY - drag.startY;
  if (!drag.holdReady) {
    if (Math.abs(distance) < EVENT_SCROLL_THRESHOLD) return;
    window.clearTimeout(drag.holdTimer);
    drag.scrolling = true;
    const maximum = Math.max(0, timelineScroll.scrollHeight - timelineScroll.clientHeight);
    const nextScrollTop = Math.max(0, Math.min(maximum, drag.startScrollTop - distance));
    const now = performance.now();
    const elapsed = Math.max(1, now - drag.lastMoveAt);
    drag.scrollVelocity = (nextScrollTop - drag.lastScrollTop) / elapsed;
    timelineScroll.scrollTop = nextScrollTop;
    drag.lastScrollTop = nextScrollTop;
    drag.lastMoveAt = now;
    drag.lastY = pointerEvent.clientY;
    pointerEvent.preventDefault();
    return;
  }
  if (!drag.dragging && Math.abs(distance) < 5) return;
  drag.dragging = true;
  autoScrollTimelineForDrag(pointerEvent);
  const destination = dragDestinationSlot(drag.event, pointerEvent);
  drag.destinationIndex = destination.index;
  drag.destinationDate = destination.date;
  drag.block.classList.remove('is-drag-ready');
  drag.block.classList.add('is-dragging');
  state.selection = { date: drag.destinationDate, index: drag.destinationIndex };
  state.moveMode = {
    stage: 'drag-preview',
    event: drag.event,
    date: drag.date,
    destinationDate: drag.destinationDate,
    sourceIndex: drag.sourceIndex,
    destinationIndex: drag.destinationIndex
  };
  renderSelection();
  pointerEvent.preventDefault();
}

function handleEventPointerEnd(pointerEvent) {
  const drag = eventDragState;
  if (!drag || drag.pointerId !== pointerEvent.pointerId) return;
  const wasDragging = drag.dragging;
  const wasScrolling = drag.scrolling;
  const scrollVelocity = drag.scrollVelocity;
  const event = drag.event;
  const date = drag.date;
  const sourceIndex = drag.sourceIndex;
  const destinationIndex = drag.destinationIndex;
  const destinationDate = drag.destinationDate;
  clearEventDrag();
  if (wasScrolling) {
    suppressEventClickUntil = Date.now() + 350;
    flingTimeline(scrollVelocity);
    return;
  }
  if (!wasDragging) return;
  suppressEventClickUntil = Date.now() + 350;
  if (destinationDate === date && destinationIndex === sourceIndex) {
    state.moveMode = null;
    state.selection = null;
    renderSelection();
    return;
  }
  beginDirectEventMove(event, sourceIndex, destinationIndex, date, destinationDate);
}

function cancelEventPointerDrag() {
  const wasDragging = eventDragState?.dragging;
  const wasScrolling = eventDragState?.scrolling;
  clearEventDrag();
  if ((wasDragging || wasScrolling) && state.moveMode?.stage === 'drag-preview') {
    state.moveMode = null;
    state.selection = null;
    renderSelection();
  }
}

const connectionOutcomeMessages = {
  owner_mismatch: '현재 로그인한 Google 계정과 연결하려는 계정이 다릅니다. 같은 계정을 선택해 주세요.',
  calendar_not_found: '연결할 Google Calendar를 찾지 못했습니다.',
  identity_error: 'Google 계정 정보를 확인하지 못했습니다.',
  refresh_token_missing: 'Google Calendar 권한을 새로 받지 못했습니다. Google 다시 연결을 눌러 같은 계정을 선택해 주세요.',
  cancelled: '연결을 취소했어요.',
  state_error: '연결 요청이 만료되었어요.',
  error: '연결에 실패했어요.'
};

function connectionOutcomeMessage(outcome) {
  return connectionOutcomeMessages[outcome] || null;
}

function handleConnectionOutcome() {
  const params = new URLSearchParams(window.location.search);
  const outcome = params.get('connection');
  const auth = params.get('auth');
  if (!outcome && !auth) return null;
  const result = outcome || auth;
  state.connectionOutcome = result;
  const messages = { analysis_pending: '분석을 시작했어요.', login_success: '로그인했어요.', ...connectionOutcomeMessages };
  if (messages[outcome] || messages[auth]) setAppMessage(messages[outcome] || messages[auth], ['analysis_pending', 'login_success'].includes(outcome || auth) ? 'info' : 'error');
  window.history.replaceState({}, '', window.location.pathname);
  return result;
}

function handleInitialDeepLink() {
  const params = new URLSearchParams(window.location.search);
  const requestedDate = params.get('date');
  if (requestedDate && /^\d{4}-\d{2}-\d{2}$/.test(requestedDate)) state.date = requestedDate;
  const gap = params.get('gap');
  if (requestedDate && gap && /^([01]\d|2[0-3]):[0-5]\d$/.test(gap)) {
    const [hour, minute] = gap.split(':').map(Number);
    state.pendingGap = { date: state.date, minute: hour * 60 + minute };
  }
}

// 알림을 누르고 들어오면 그 빈 시간으로 가서 빠른 등록을 바로 연다.
async function openPendingGap() {
  const pending = state.pendingGap;
  if (!pending) return;
  state.pendingGap = null;
  window.history.replaceState({}, '', window.location.pathname);
  if (!timelineView(pending.date)) return;
  await new Promise((resolve) => window.setTimeout(resolve, 500));
  const index = Math.min(SLOT_COUNT - 1, Math.ceil(pending.minute / SLOT_MINUTES));
  const dayIndex = timelineDayIndex(pending.date);
  if (dayIndex >= 0) setProgrammaticTimelineScroll(Math.max(0, dayIndex * DAY_HEIGHT + index * ROW_HEIGHT - timelineScroll.clientHeight * 0.36));
  if (eventConflicts(index, null, pending.date).length) return;
  selectSlot(index, pending.date);
}

// '평소 이 시간' 추천: 최근 4주 같은 요일·같은 시간에 2번 이상 한 일
const usualByDate = new Map();

function loadUsual(date) {
  if (!usualByDate.has(date)) {
    usualByDate.set(date, request(`/api/calendar/usual?date=${encodeURIComponent(date)}`)
      .then((result) => { usualByDate.set(date, result?.slots || {}); return result?.slots || {}; })
      .catch(() => { usualByDate.delete(date); return {}; }));
  }
  return usualByDate.get(date);
}

function usualSuggestionNode(suggestion) {
  const wrap = document.createElement('div');
  wrap.className = 'usual-suggestion';
  const label = document.createElement('p');
  label.className = 'usual-label';
  label.textContent = '평소 이 시간';
  wrap.append(label, pickerButton(suggestion.title, () => beginResolution(suggestion.title, null, null, suggestion.colorId || 'default'), 'choice-button', suggestion.color || calendarColorForId(suggestion.colorId || 'default')));
  return wrap;
}

connectButton.addEventListener('click', () => {
  const willOpen = connectionPanel.hidden;
  closeFloatingPanels();
  setPanelState(connectionPanel, connectButton, willOpen);
});

comparisonButton?.addEventListener('click', openComparison);
comparisonBackButton?.addEventListener('click', closeComparison);

comparisonDateLabel?.addEventListener('pointerdown', (event) => {
  if (event.pointerType === 'mouse' && event.button !== 0) return;
  comparisonSwipeState = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY };
  try {
    comparisonDateLabel.setPointerCapture?.(event.pointerId);
  } catch {
    // 일부 WebView에서는 synthetic pointer capture를 지원하지 않는다.
  }
});

comparisonDateLabel?.addEventListener('pointerup', (event) => {
  const swipe = comparisonSwipeState;
  if (!swipe || swipe.pointerId !== event.pointerId) return;
  comparisonSwipeState = null;
  try {
    comparisonDateLabel.releasePointerCapture?.(event.pointerId);
  } catch {
    // Capture가 만들어지지 않은 경우다.
  }
  const deltaX = event.clientX - swipe.startX;
  const deltaY = event.clientY - swipe.startY;
  if (Math.abs(deltaX) >= 48 && Math.abs(deltaX) > Math.abs(deltaY) * 1.25) {
    suppressComparisonDateClickUntil = Date.now() + 450;
    navigateComparisonDate(deltaX < 0 ? 1 : -1);
  }
});

comparisonDateLabel?.addEventListener('pointercancel', () => {
  comparisonSwipeState = null;
});

comparisonDateLabel?.addEventListener('click', () => {
  if (Date.now() < suppressComparisonDateClickUntil) return;
  if (comparisonIsOpen()) void loadComparison(undefined, { preserveScroll: true });
});

comparisonDateLabel?.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') {
    event.preventDefault();
    navigateComparisonDate(-1);
  } else if (event.key === 'ArrowRight') {
    event.preventDefault();
    navigateComparisonDate(1);
  }
});

googleConnectButton.addEventListener('click', () => undefined);

calendarSelectorToggle?.addEventListener('click', () => {
  if (calendarSelectorList?.hidden) openCalendarSelector();
  else closeCalendarSelector();
});

calendarPatternAnalysisButton?.addEventListener('click', () => { void startCalendarPatternAnalysis(); });

googleDisconnectButton.addEventListener('click', async () => {
  googleDisconnectButton.disabled = true;
  try {
    window.localStorage.removeItem(API_CONNECTION_KEY);
    state.status = null;
    closeFloatingPanels();
    await refreshConnectionState();
  } catch (error) {
    setAppMessage(error.message, 'error');
  } finally {
    googleDisconnectButton.disabled = false;
  }
});

quickCategoryEditButton?.addEventListener('click', () => {
  if (!canEditQuickCategories() && !state.quickCategoryEditing) return;
  if (!state.quickCategoryEditing) {
    state.quickCategoryEditing = true;
    state.quickCategoryEditScopeId = state.category?.mode === 'details' ? state.category.category.id : null;
  }
  else if (state.quickCategoryDeleteTarget) state.quickCategoryDeleteTarget = null;
  else if (state.quickCategoryEditTarget) state.quickCategoryEditTarget = null;
  else {
    state.quickCategoryEditing = false;
    state.quickCategoryEditScopeId = null;
  }
  renderPicker();
});
autoLessonExtensionToggle?.addEventListener('change', updateAutoLessonExtensionSetting);

dateCaptionSetting?.addEventListener('submit', updateDateCaption);


function ensureEditableQuickCategories() {
  if (state.profile?.useDefaultCategories && !state.profile.categories?.length) {
    state.profile = { ...state.profile, useDefaultCategories: false, categories: structuredClone(defaultCategories) };
  }
  if (!state.profile) state.profile = { useDefaultCategories: false, categories: structuredClone(defaultCategories) };
}

function quickCategoryEditScope() {
  if (!state.quickCategoryEditScopeId) return null;
  return categoryById(state.quickCategoryEditScopeId, state.profile?.categories || []);
}

function quickCategoryEditItems() {
  const scope = quickCategoryEditScope();
  return scope ? (scope.children || []) : (state.profile?.categories || []);
}

function renderQuickCategoryEditor() {
  ensureEditableQuickCategories();
  quickCategoryEditButton.hidden = false;
  const scope = quickCategoryEditScope();
  const head = document.createElement('div');
  head.className = 'quick-edit-head';
  const where = document.createElement('p');
  where.className = 'drawer-copy';
  where.textContent = scope ? `편집 중: ${categoryRecordTitle(scope, state.profile.categories)}` : '편집 중: 첫 화면 버튼';
  head.append(where);
  if (scope) {
    const trail = categoryTrail(scope.id, state.profile.categories) || [];
    head.append(pickerButton('‹ 위로', () => {
      state.quickCategoryEditScopeId = trail.length > 1 ? trail[trail.length - 2].id : null;
      renderPicker();
    }, 'subtle-button quick-edit-up'));
  }
  pickerContent.append(head);
  const stack = document.createElement('div');
  stack.className = 'choice-stack quick-category-edit-grid';
  appendEditableCategoryButtons(stack, quickCategoryEditItems());
  stack.append(pickerButton('추가', () => {
    state.quickCategoryEditTarget = { isNew: true };
    renderPicker();
  }, 'subtle-button quick-category-add-button'));
  pickerContent.append(stack);
}

function appendEditableCategoryButtons(container, items) {
  const colorOrder = [...new Set(items.map((category) => categoryColorId(category)))];
  for (const color of colorOrder) {
    const group = sortedCategories(items.filter((category) => categoryColorId(category) === color));
    if (!group.length) continue;
    const groupElement = document.createElement('div');
    groupElement.className = 'category-color-group';
    for (const category of group) {
      const wrapper = document.createElement('div'); wrapper.className = 'quick-category-edit-wrap';
      const edit = pickerButton(category.label, () => {
        state.quickCategoryEditTarget = { id: category.id };
        renderPicker();
      }, 'choice-button quick-category-edit-choice', colorForCategory(category));
      edit.setAttribute('aria-label', `${category.label} 수정`);
      const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'quick-category-delete'; remove.textContent = '×'; remove.setAttribute('aria-label', `${category.label} 삭제`);
      remove.addEventListener('click', () => requestQuickCategoryDelete(category));
      wrapper.append(edit, remove); groupElement.append(wrapper);
    }
    container.append(groupElement);
  }
}

function renderQuickCategoryEditForm(target) {
  ensureEditableQuickCategories();
  quickCategoryEditButton.hidden = false;
  const item = target.isNew ? null : categoryById(target.id, state.profile.categories);
  if (!target.isNew && !item) {
    state.quickCategoryEditTarget = null;
    renderPicker();
    return;
  }
  const form = document.createElement('form'); form.className = 'quick-category-edit-form';
  const input = document.createElement('input'); input.type = 'text'; input.maxLength = 180; input.placeholder = '일정 이름'; input.value = item?.label || ''; input.setAttribute('aria-label', '빠른 등록 이름');
  const editableColors = editableCalendarColorOptions();
  const parentScope = quickCategoryEditScope();
  const currentColorId = item ? categoryColorId(item) : (parentScope ? categoryColorId(parentScope) : 'default');
  let selectedColorId = editableColors.some((option) => option.id === currentColorId) ? currentColorId : 'default';
  const colorChoices = document.createElement('div'); colorChoices.className = 'event-color-row quick-category-edit-colors';
  for (const option of editableColors) {
    const swatch = document.createElement('button'); swatch.type = 'button'; swatch.className = 'event-color-swatch';
    if (option.id === selectedColorId) swatch.classList.add('is-selected');
    swatch.style.setProperty('--event-swatch-color', option.color);
    swatch.setAttribute('aria-label', '빠른 등록 색상 선택');
    swatch.addEventListener('click', () => {
      selectedColorId = option.id;
      for (const choice of colorChoices.children) choice.classList.toggle('is-selected', choice === swatch);
    });
    colorChoices.append(swatch);
  }
  const save = document.createElement('button'); save.type = 'submit'; save.className = 'primary-action'; save.textContent = '저장';
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const label = sanitizeQuickCategoryTitle(input.value);
    if (!label) { input.focus(); return; }
    if (item) state.profile.categories = updateQuickCategoryButton(state.profile.categories, item.id, label, selectedColorId);
    else {
      const id = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const scope = quickCategoryEditScope();
      const prefix = scope ? categoryRecordTitle(scope, state.profile.categories) : '';
      const title = prefix ? `${prefix} / ${label}` : label;
      const nextItem = { id, label, title, colorId: selectedColorId };
      state.profile.categories = appendQuickCategoryToScope(state.profile.categories, scope?.id || null, nextItem);
    }
    state.quickCategoryEditTarget = null;
    renderPicker();
    void saveQuickCategories().catch((error) => setAppMessage(error.message, 'error'));
  });
  form.append(input, save);
  pickerContent.append(form, colorChoices);
  if (item) {
    const childCount = item.children?.length || 0;
    pickerContent.append(pickerButton(childCount ? `하위 항목 편집 (${childCount}개) ›` : '하위 항목 추가 ›', () => {
      state.quickCategoryEditScopeId = item.id;
      state.quickCategoryEditTarget = null;
      renderPicker();
    }, 'subtle-button'));
  }
  pickerContent.append(pickerButton('이전', () => {
    state.quickCategoryEditTarget = null;
    renderPicker();
  }, 'subtle-button'));
  queueMicrotask(() => input.focus());
}

function requestQuickCategoryDelete(category) {
  state.quickCategoryDeleteTarget = { id: category.id, label: category.label };
  renderPicker();
}

function renderQuickCategoryDeleteConfirmation(target) {
  quickCategoryEditButton.hidden = false;
  const category = categoryById(target.id, state.profile?.categories || []);
  if (!category) {
    state.quickCategoryDeleteTarget = null;
    renderPicker();
    return;
  }
  const copy = document.createElement('p');
  copy.className = 'drawer-copy quick-category-delete-copy';
  copy.textContent = category.children?.length
    ? `“${category.label}”과(와) 하위 항목을 삭제할까요?`
    : `“${category.label}”을(를) 삭제할까요?`;
  const actions = document.createElement('div');
  actions.className = 'choice-stack';
  actions.append(
    pickerButton('삭제', () => confirmQuickCategoryDelete(category), 'choice-button is-destructive'),
    pickerButton('이전', () => {
      state.quickCategoryDeleteTarget = null;
      renderPicker();
    }, 'subtle-button')
  );
  pickerContent.append(copy, actions);
}

function confirmQuickCategoryDelete(category) {
  const previousCategories = structuredClone(state.profile?.categories || []);
  const nextCategories = removeQuickCategoryBranch(previousCategories, category.id);
  state.profile = { ...(state.profile || {}), categories: nextCategories };
  state.quickCategoryDeleteTarget = null;
  renderPicker();
  void saveQuickCategories().catch((error) => {
    state.profile = { ...(state.profile || {}), categories: previousCategories };
    renderPicker();
    setAppMessage(`“${category.label}”을(를) 삭제하지 못했습니다. ${error.message}`, 'error');
  });
}

function sanitizeQuickCategoryTitle(value) {
  return String(value || '').replace(/[\u0000-\u001F\u007F]/g, '').replace(/\s+/g, ' ').trim();
}

function removeQuickCategoryBranch(items, id) {
  return (items || []).flatMap((item) => {
    if (item.id === id) return [];
    const next = { ...item };
    if (next.children) next.children = removeQuickCategoryBranch(next.children, id);
    return [next];
  });
}

function appendQuickCategoryToScope(items, scopeId, nextItem) {
  if (!scopeId) return [...(items || []), nextItem];
  return (items || []).map((item) => {
    if (item.id === scopeId) return { ...item, children: [...(item.children || []), nextItem] };
    if (!item.children) return item;
    return { ...item, children: appendQuickCategoryToScope(item.children, scopeId, nextItem) };
  });
}

function updateQuickCategoryButton(items, id, label, colorId) {
  return (items || []).map((item) => {
    const next = { ...item };
    if (item.id === id) {
      const previousPath = categoryRecordTitle(item, state.profile?.categories || items);
      const nextPath = renameQuickCategoryPath(previousPath, label);
      return renameQuickCategoryBranch(next, previousPath, nextPath, label, colorId);
    }
    if (next.children) next.children = updateQuickCategoryButton(next.children, id, label, colorId);
    return next;
  });
}

function renameQuickCategoryPath(path, label) {
  const segments = String(path || '').split(/\s*\/\s*/).filter(Boolean);
  if (!segments.length) return label;
  segments[segments.length - 1] = label;
  return segments.join(' / ');
}

function renameQuickCategoryBranch(item, previousPath, nextPath, nextLabel, colorId = item.colorId, isRoot = true) {
  const rewrite = (value) => {
    if (!value) return value;
    const escaped = previousPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return value.replace(new RegExp(`^${escaped}(?=\\s*(?:/|$))`), nextPath);
  };
  return {
    ...item,
    label: isRoot ? nextLabel : item.label,
    colorId: isRoot ? colorId : item.colorId,
    title: rewrite(item.title),
    prefix: rewrite(item.prefix),
    children: item.children?.map((child) => renameQuickCategoryBranch(child, previousPath, nextPath, nextLabel, colorId, false))
  };
}
let profileSaveQueue = Promise.resolve();
function saveQuickCategories() {
  const categories = structuredClone(state.profile?.categories || []);
  profileSaveQueue = profileSaveQueue.catch(() => undefined).then(async () => {
    const result = await request('/api/settings/quick-categories', { method: 'PUT', body: JSON.stringify({ categories }) });
    state.profile = { ...(state.profile || {}), categories: result.categories };
  });
  return profileSaveQueue;
}

async function navigateTimelineDate(amount) {
  const targetDate = shiftDate(state.date, amount);
  markTimelineInteraction();
  focusTimelineDate(targetDate);
  state.selection = null;
  closePicker();
  await loadDay({
    focusDate: targetDate,
    dates: initialTimelineDates(targetDate),
    scrollToFocus: true
  });
}

async function extendTimelineAtBoundary(direction) {
  if (timelineBoundaryLoading || !state.timelineDates.length) return;
  timelineBoundaryLoading = true;
  const previousScrollTop = timelineScroll.scrollTop;
  const focusDate = direction < 0 ? state.timelineDates[0] : state.timelineDates.at(-1);
  const unlockedDate = shiftDate(focusDate, direction);
  const unlockedDates = direction < 0
    ? [unlockedDate, ...state.timelineDates]
    : [...state.timelineDates, unlockedDate];
  const anchoredScrollTop = direction < 0 ? previousScrollTop + DAY_HEIGHT : previousScrollTop;
  markTimelineInteraction();
  focusTimelineDate(focusDate);
  try {
    await loadDay({
      focusDate,
      dates: unlockedDates,
      preserveScroll: true,
      scrollTop: anchoredScrollTop,
      scrollToFocus: false
    });
  } finally {
    timelineBoundaryLoading = false;
  }
}

function handleTimelineScroll() {
  if (timelineScrollFrame !== null) return;
  timelineScrollFrame = requestAnimationFrame(() => {
    timelineScrollFrame = null;
    if (!state.timelineDates.length) return;
    timelineScrollGeneration += 1;
    const scrollTop = timelineScroll.scrollTop;
    const scrollDelta = scrollTop - timelineLastScrollTop;
    if (Math.abs(scrollDelta) > 0.5) timelineUserScrollDirection = Math.sign(scrollDelta);
    timelineLastScrollTop = scrollTop;
    const anchor = scrollTop + Math.min(timelineScroll.clientHeight * 0.35, DAY_HEIGHT - 1);
    const dayIndex = Math.max(0, Math.min(state.timelineDates.length - 1, Math.floor(anchor / DAY_HEIGHT)));
    const visibleDate = state.timelineDates[dayIndex];
    if (visibleDate && visibleDate !== state.date && !state.selection && pickerDrawer.hidden) {
      markTimelineInteraction();
      focusTimelineDate(visibleDate);
    }

    const maximum = Math.max(0, timelineScroll.scrollHeight - timelineScroll.clientHeight);
    if (!timelineBoundaryUserGesture) return;
    if (timelineUserScrollDirection < 0 && scrollTop <= TIMELINE_EDGE_THRESHOLD) {
      timelineBoundaryUserGesture = false;
      void extendTimelineAtBoundary(-1);
    } else if (timelineUserScrollDirection > 0 && maximum - scrollTop <= TIMELINE_EDGE_THRESHOLD) {
      timelineBoundaryUserGesture = false;
      void extendTimelineAtBoundary(1);
    }
  });
}

dateLabel.addEventListener('pointerdown', (event) => {
  if (event.pointerType === 'mouse' && event.button !== 0) return;
  dateSwipeState = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY };
  try {
    dateLabel.setPointerCapture?.(event.pointerId);
  } catch {
    // Synthetic pointer events and some WebViews do not expose an active capture target.
  }
});

dateLabel.addEventListener('pointerup', (event) => {
  const swipe = dateSwipeState;
  if (!swipe || swipe.pointerId !== event.pointerId) return;
  dateSwipeState = null;
  try {
    dateLabel.releasePointerCapture?.(event.pointerId);
  } catch {
    // No capture was acquired.
  }
  const deltaX = event.clientX - swipe.startX;
  const deltaY = event.clientY - swipe.startY;
  if (Math.abs(deltaX) >= 48 && Math.abs(deltaX) > Math.abs(deltaY) * 1.25) {
    suppressDateLabelClickUntil = Date.now() + 450;
    void navigateTimelineDate(deltaX < 0 ? 1 : -1);
  }
});

dateLabel.addEventListener('pointercancel', () => {
  dateSwipeState = null;
});

dateLabel.addEventListener('click', async () => {
  if (Date.now() < suppressDateLabelClickUntil) return;
  markTimelineInteraction();
  state.selection = null;
  closePicker();
  const today = dateKey(new Date());
  await loadDay({
    focusDate: today,
    dates: initialTimelineDates(today),
    preserveScroll: false,
    scrollToFocus: true
  });
});

dateLabel.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') {
    event.preventDefault();
    void navigateTimelineDate(-1);
  } else if (event.key === 'ArrowRight') {
    event.preventDefault();
    void navigateTimelineDate(1);
  }
});

timelineScroll.addEventListener('pointerdown', () => {
  timelineBoundaryUserGesture = true;
  timelineUserScrollDirection = 0;
}, { passive: true });

timelineScroll.addEventListener('wheel', () => {
  timelineBoundaryUserGesture = true;
  timelineUserScrollDirection = 0;
}, { passive: true });

timelineScroll.addEventListener('keydown', (event) => {
  if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) {
    timelineBoundaryUserGesture = true;
  }
});

timelineScroll.addEventListener('scroll', handleTimelineScroll, { passive: true });

timeAxis.addEventListener('click', (event) => {
  event.preventDefault();
  closePicker();
});

scheduleGrid.addEventListener('click', (event) => {
  if (Date.now() < suppressGridClickUntil) {
    event.preventDefault();
    return;
  }
  const button = event.target.closest('[data-slot]');
  if (button) selectSlot(Number(button.dataset.slot), button.dataset.day);
});

// 빈 칸을 길게 누른 뒤 위아래로 쓸어서 여러 칸을 한 번에 선택
function slotDragRange(drag, pointerEvent) {
  const point = slotFromPointer(pointerEvent);
  let current = point.date === drag.date ? point.index : (state.timelineDates.indexOf(point.date) > state.timelineDates.indexOf(drag.date) ? SLOT_COUNT - 1 : 0);
  let start = drag.anchor;
  let end = drag.anchor;
  const step = current >= drag.anchor ? 1 : -1;
  for (let index = drag.anchor + step; step > 0 ? index <= current : index >= current; index += step) {
    if (eventConflicts(index, null, drag.date).length) break;
    if (step > 0) end = index; else start = index;
  }
  return { start, span: end - start + 1 };
}

function updateSlotDragSelection(pointerEvent) {
  const drag = slotDragState;
  const range = slotDragRange(drag, pointerEvent);
  if (state.selection?.index === range.start && selectionSpan() === range.span) return;
  if (range.span !== (drag.lastSpan || 1)) navigator.vibrate?.(6);
  drag.lastSpan = range.span;
  state.selection = { date: drag.date, index: range.start, span: range.span };
  renderSelection();
}

function activateSlotDrag(pointerEvent) {
  const drag = slotDragState;
  if (!drag || drag.active) return;
  drag.active = true;
  if (!pickerDrawer.hidden) closePicker();
  state.selection = { date: drag.date, index: drag.anchor, span: 1 };
  if (drag.date !== state.date) focusTimelineDate(drag.date);
  markTimelineInteraction();
  stopTimelineMomentum();
  navigator.vibrate?.(12);
  renderSelection();
  if (pointerEvent) updateSlotDragSelection(pointerEvent);
}

function clearSlotDrag() {
  if (slotDragState?.holdTimer) window.clearTimeout(slotDragState.holdTimer);
  slotDragState = null;
}

scheduleGrid.addEventListener('pointerdown', (pointerEvent) => {
  if (pointerEvent.pointerType === 'mouse' && pointerEvent.button !== 0) return;
  if (state.moveMode || eventDragState) return;
  const button = pointerEvent.target.closest('[data-slot]');
  if (!button) return;
  const anchor = Number(button.dataset.slot);
  const date = button.dataset.day;
  if (!Number.isInteger(anchor) || !timelineView(date) || eventConflicts(anchor, null, date).length) return;
  clearSlotDrag();
  slotDragState = {
    pointerId: pointerEvent.pointerId,
    pointerType: pointerEvent.pointerType,
    startX: pointerEvent.clientX,
    startY: pointerEvent.clientY,
    anchor,
    date,
    active: false,
    holdTimer: null
  };
  if (pointerEvent.pointerType !== 'mouse') {
    slotDragState.holdTimer = window.setTimeout(() => activateSlotDrag(null), SLOT_DRAG_HOLD_MS);
  }
});

scheduleGrid.addEventListener('pointermove', (pointerEvent) => {
  const drag = slotDragState;
  if (!drag || drag.pointerId !== pointerEvent.pointerId) return;
  const moved = Math.hypot(pointerEvent.clientX - drag.startX, pointerEvent.clientY - drag.startY);
  if (!drag.active) {
    if (drag.pointerType === 'mouse' && moved > 6) {
      scheduleGrid.setPointerCapture?.(pointerEvent.pointerId);
      activateSlotDrag(pointerEvent);
    } else if (drag.pointerType !== 'mouse' && moved > EVENT_SCROLL_THRESHOLD) {
      clearSlotDrag();
    }
    return;
  }
  pointerEvent.preventDefault();
  const bounds = timelineScroll.getBoundingClientRect();
  if (pointerEvent.clientY < bounds.top + EVENT_DRAG_EDGE_SCROLL_ZONE) timelineScroll.scrollTop -= EVENT_DRAG_EDGE_SCROLL_STEP;
  else if (pointerEvent.clientY > bounds.bottom - EVENT_DRAG_EDGE_SCROLL_ZONE) timelineScroll.scrollTop += EVENT_DRAG_EDGE_SCROLL_STEP;
  updateSlotDragSelection(pointerEvent);
});

function finishSlotDrag(pointerEvent) {
  const drag = slotDragState;
  if (!drag || drag.pointerId !== pointerEvent.pointerId) return;
  const wasActive = drag.active;
  clearSlotDrag();
  if (!wasActive) return;
  suppressGridClickUntil = Date.now() + 400;
  const selection = state.selection;
  if (!selection) return;
  selectSlot(selection.index, selection.date, { silent: true });
  state.selection.span = selection.span;
  renderSelection();
  renderPicker();
}

scheduleGrid.addEventListener('pointerup', finishSlotDrag);
scheduleGrid.addEventListener('pointercancel', (pointerEvent) => {
  if (slotDragState?.active) finishSlotDrag(pointerEvent);
  else clearSlotDrag();
});
scheduleGrid.addEventListener('contextmenu', (event) => {
  if (slotDragState) event.preventDefault();
});
timelineScroll.addEventListener('touchmove', (event) => {
  if (slotDragState?.active && event.cancelable) event.preventDefault();
}, { passive: false });

eventLayer.addEventListener('pointerdown', handleEventPointerDown);
eventLayer.addEventListener('pointermove', handleEventPointerMove);
eventLayer.addEventListener('pointerup', handleEventPointerEnd);
eventLayer.addEventListener('pointercancel', cancelEventPointerDrag);

eventLayer.addEventListener('click', (event) => {
  if (Date.now() < suppressEventClickUntil) {
    event.preventDefault();
    return;
  }
  const block = event.target.closest('[data-event-id]');
  const selectedEvent = block ? eventForDay(block.dataset.day, block.dataset.eventId) : null;
  if (selectedEvent) selectExistingEvent(selectedEvent, block.dataset.day);
  else {
    const slot = slotFromPointer(event);
    selectSlot(slot.index, slot.date);
  }
});

allDayRow.addEventListener('click', (event) => {
  const block = event.target.closest('[data-event-id]');
  const selectedEvent = block ? eventForDay(block.dataset.day, block.dataset.eventId) : null;
  if (selectedEvent) selectExistingEvent(selectedEvent, block.dataset.day);
});

drawerScrim.addEventListener('click', closePicker);

document.addEventListener('click', (event) => {
  if (!connectionPanel.hidden && !connectionPanel.contains(event.target) && !connectButton.contains(event.target)) {
    setPanelState(connectionPanel, connectButton, false);
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (comparisonIsOpen()) {
      closeComparison();
      return;
    }
    if (!pickerDrawer.hidden) closePicker();
    closeFloatingPanels();
  }
});

async function initialize() {
  handleInitialDeepLink();
  renderGrid();
  handleConnectionOutcome();
  captureConnectionFromLocation();
  await refreshConnectionState();
  await openPendingGap();
  window.setInterval(() => {
    if (timelineDayIndex(dateKey(new Date())) >= 0) {
      renderMissingIntervals();
      if (!notificationPanel.hidden) renderRecordStatus();
    }
  }, 60 * 1000);
}

initialize();
