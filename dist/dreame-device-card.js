/* Work-in-progress presentation only. No cloud requests or raw property writes. */
const DREAME_DOMAIN = "dreame_wet_dry_vacuum";
// The devices come from what Home Assistant already gave the page; only the entity entries the card can use are read
// (the Dreame integration's, the chosen device's and the entities set in the card), not the whole registry of every
// entity in the house (over a megabyte on a big system).
// Older Home Assistant, or before the page has the lists: the full lists, as before.
const quickRegistry = async (hass, domain, config = {}) => {
  const devices = Object.values(hass.devices || {});
  const chosen = new Set([config.entity, ...Object.values(config.entities || {})].filter(Boolean));
  const ids = Object.values(hass.entities || {}).filter((e) => e.platform === domain || chosen.has(e.entity_id) ||
    (config.device_id && e.device_id === config.device_id)).map((e) => e.entity_id);
  if (devices.length && ids.length) {
    try {
      const got = await hass.callWS({ type: "config/entity_registry/get_entries", entity_ids: ids });
      return [devices, Object.values(got || {}).filter(Boolean)];
    } catch (_) { /* the full lists below */ }
  }
  return Promise.all([hass.callWS({ type: "config/device_registry/list" }), hass.callWS({ type: "config/entity_registry/list" })]);
};
// Dreame logos ship inside the card (no image is loaded from the internet or the user's files).
// Square logo tile for the header (default; logo: none shows the brand name as text instead, logo: <url> overrides).
const DREAME_BADGE_LOGO = "data:image/webp;base64,UklGRl4NAABXRUJQVlA4TFINAAAvv8AvAFVYw7Y9jdzqk2zPzEI3uGEoMzO3gTIzt2FmzsymjMGFCXNy+JS5PYEyt2EqM9NudrMxyLoq23Lm0N+VPlOQJEmRJJmZ5zIzw8D+/4G7d0VLsm3TtpX9qP6VubatZ/zb9mr9d+C2bSTJO5174fRIO1/g+L+vJv9p8p8m/2mSBh8eXKgkJGVDq1gYErkc2PARg0oSlcjFEI9OEuUjlsCqjrcvcazjIlGJ0oVuDmJCcKB0YS6VA83x3yEGqX2F/1F5F8QdLO9F5U7za47NvspTHnnNd49pkzgQZW3LgHrjpRJVqkmNAtV4YJ7yl2qtaOucNGKNLp5is1CNucgjr0BaaDZmk3oHHD40otT3Z5iDe/GKa5QPBrmXn/APzbQZevvigsFD1D4Dfoqlup8W0gcKAkGNeoebj+mYrRqJYFBrRK3n4SH8Hd+Bo4BDH8j/89W/k5WcXIE2nZW7dtWh2lM7a6d26dSOyAWaoOdQDw5JR3GBuzBHrdVK5WmrdmobxLaWCGP7pud2tz6BCDTaXHW4Ai3RGu3RTu3TLojYTkId1NFa40FweJDigKMed6QDMjo/74nDgdzLBzhDLap5uuEVx+HAQ3T7Cf1bl5TY3nafQihUf8YBaq72aZO2aS/VTonWOkm6qpl64hVwuCio+yz+e9L6OoGAABojSg7WvfoComklcT8QGlAgQKAkSWAgN2sHIra0B/wdpwcGEqNkDOQwuMB12icgMyR3y4ZsPPqwgW/iAEFIYLt42yaO3fARdm/jrmZuEExlTKLMo2aBGEEEoUSH6ElwOCigcIH3yUwmKjVF0UooHRpIKoi36HuIwwi7MCPmmEknlbArpZUhKwmxCVQLDhcRanHu0MOcoslM8WQSdqWLU5q0piDSaSK2G/VgIDRlSc7UOnC4kPI+jhFNJkWBGZQ6YLBzgQz/VLPQlA5Js9yxRVmq8tAUJ5WiZBKRLktyclapIDzgzJQMxMjJGaAB6ZU+UX11o05VWUjSSWgG52dxuIjQgGmhAzJyyvQL9mp9Wt/oPhmQXjlRFFZIDqnnjMNGlG4DB6S1LsLQ9Eqf9FFfaY3YT3iLHpc8IdjA9TpdIJr0QJppqsRglfEujhSEHOkhKdPdYvKhRZLDV7G/SMikD5jSZCfKYrUOhOZQDVTv1lsiENSIA3Wt7tQOcHgoqJiOjCDpmZlf1IDfUQ+t6/AtHtdZEYfpmZNG+HAgAULXrDS4nahDAxDrUQu9HZeJBkJnajhc+AhTS93GOGBOqGfTgN+AEdVDyxvIAwPWyDQaIyoVSHd9IR8MPqTAkINORqCOtkAcDNoGblK3wJgR1konu0VZgnJBSAalQbXYiWgwahcYOLCgYjoVFSQz8yPxsU5Xh4wZmJOyQeLPJdCqSZCtMBTXP1EaCMnoiJwl48RZmz0f1TYY3lc3ImSFiigVSCvlweFDxjs4QhAjSJIW6JC8LBHdN+ofGitUIPyDXCSUB0JtBMXNmYVSZJD0VE69PDTCg5ADxfFqjh9ipjK1sHxi8BBmauhAjJk/Mp/LqGggsI1vHmPQYX4nwanzumLSUBSfmGkXHJUoMZp0TsLV6hQSqjPwI3xw6Chv43DBJF3UWhlRwZw928BRq2zKZCidYrSnMgPtVbmKskSC0RQz1RXKNIiTajUiMjSVBxv5MY2K1jD9BA4HMu6YrdqsjW6L2yLc7DZrkx7WyaKhSm/VEo9EoQfoKK3Qh1qPLQhrPT5GI4vOED74FdqkN6MnQEYM5bFepwWCzbIcInwJhwcGcjEm6eDApETST59jocoDSgnaAHZDlReoWWUtyiKVBwLbzbXdNrrNbrO2CLcgQb3B/cqCGi/sshztAd9P5waiuigbiMOGBJoj2xXBS3ZyBdTluFRX5OLZ34gsgI6dV8XhIEq3RQ5QC5ypG+aSXJZAl0dfyDFCH7tohvKBqDn9xQ4uMnq/fAwcqpQgVs7TrxDZPsLbOkIQvBof0gOVKUNWiqa3DhfEDJ7SPnEV03xBmk1WURZKPLJvrtku6+TSc3LpcdkRCueCecJxMOjCqcouRXGgP8NpoYGcjtdJDpISIklIJTBoiFhJTVeDfHiQAAcJDQRhIiI5ZHtb4ZToicOzT57+vvHZ907hDrp/x0nH4fbgOOBYg+MBgrTIkxKrhChHBILd9Sm+0zUxYkWBIEXBfbM6HKOSGUizQ/LaImoVSCqISAompITMfRHJsfCTysjg+FJniQbm9HkdMhQNJCQSM1a0Blk2UT9CdBEpZiARJTR4tN5DGM/w60d/3vfj3ehf99978R0TcqrDV6iHD6w9R99Hh1EGjPRqP4nDQYS33OGBURdoI3CdugNihE56QB01Xxw48ig5IM3OsjuRnARIgjFCzh7ayb8ZF3qzHUxEkHPzHmSADLVonVwndVTSVaWiMUOSUg/91dVCJAcpkPS0WV3TsXUe3Vmd0/noOl3SMudmk0L2ffPx/cO/lnz6dOjdnYG3d8b9eLj83acbnv2w8/zDgczjl/P3u89/WPHlw2s+fVb+4M8UaEereTliRo0WMOpCbQXiWnQVSSZGSixLu4E4OqUjTmQFjDWl6dw6tk6uc+sUoS5JWp7NV8FMUyaQ9FbZojhA7+qvljFDdPrON5BCM3Rb28la96z7l3tNC13XBhtROiPiI0hDUX5Dt6EHzEGqyTo871ZpVVvl1KpNqefa29kJDh+h/ZYnv1Z8ezb6z+UhN/cG/r497OftKd8eT/3y3ryPnyz58NG8jx9N+/x28o+nw29v9f718OgXX5gwOUiNtB+IwYaU7eDwoJZR85gi6qUfhD5iaR0I1RV4U6vcKrZKqxXS8/oKHD50waS2Ga1eDLvgQshGAzg+su4PwJgypjIepH8EZ/MmnD7HttLNkJFjZjN55IIhhpPoDSf/I40CRvq3/lnz4os7vz8Zendz2M3NQfe3Bt/fHHh3Z8DtvYG3dwfe3Bl0c3vI7xtDfl8be3fpks9vi/rXgGEd7FkS0234NcEF2gZsAEcjbg/V2djiOJQoSgMjfaQ8EKJRiv2jgklNPo6i7j7X8KFjiuiAeVVi3pRRGRc2dNIIjq04V6CEpE9+E4cDCb+j2xgH5BStkdqDVREj9NkbT7+/++N7vX88GnZza/TtrWG3N4bfXh96f10Pvbs5+PeNAT9v3f3rQfW7zy84/4JMg22sfgeDgzBHKEQjfOCPGI8XgC48II5WyfYHkyX9I5Lhilmp/xtIT6V2wkE9bGhdj+/xFvpasVmgsnQPfoEIUcas+GBw4EP0uiVoFoiZsvVIxBeDnJPcajHUYTeishEJ1+bg5CL34O8jn395ztsPb/z0fPj3J7lfD8fdPJz488Gkn0/u+fKi5sPHrz//pv78+wSKjSY5qr3oOGzI2Q1kQB8MHnxoxNH4g7KRsFiCIXLRgEZEY2mEA10o6YGxcp2Wa2XmZ1EWCavVDx0EsUIBORefQ6ysJMDAWZVCI9cGw1foL0gqtLrNJnHYkJycPWQgXTVJD2ueFgkXkxAu1lIsxgcK3dAO9DrrKgC4w89f8578/MGLb5599cXLL79d9+zn7x/8LXz8gCuIBEJtivnkwUcMyKC1D2RAHHMJTqTrRtK6uz9pURZmMelQMMs0H0+isO8mFzhdVmgsGTJjjlJaG6FJrCSU42SsR/BpJCvIWXUEoZT+EvZzJFaMPBQbHB6iRQ+CJMKzNqVDspJJkkUouzng+BUVocsSoBe+ACebmHxwoHeFDA9jL5EQOpPeIh8uwuvG4JEA9IEYMFbikVykf5SWqIdoMMXRJ+pfKPC7YxqspCeVyNyHSII0fbT1igNl301TkxpT5lYlH6Gu6gIdTHfQrMAcmbXicOAjsm7vATPmWIHARIWIE8QRbts3dHDopKYFPcxC7cWvUCv8Gd2RipniyUaYCtaNR8ocKxdiK0JgmDFqNlZazuRN8kjbWFM0MLJg6Kij9TwK/O6YChAMbBrOyASCllEXXakl+kqSDW1gPe4fOhCYWeII4cMFfo4eAkFgbtQ3CNtQWIezEXjWJIFnsqHWsIEmI0Dp35FDkiRX4ktw7AYz5ROnoDZ85JURBA/VB+AIhu/bOjgwoJ7YDo5GoGSJMwJ0IKmZnCgLWCYwQrAppUMyNnWEVqEQkAHfwBRMVEXLtuyWSzZaa6zCw9gGDnTAIDPl4DVN0KRU6B1FMj+DD4ZXMBkVGKUqfInIKdpYjgmYpCkt13ROuWSb1tlOdLblWraNxyoEs6oYkH/DWFQgeR0i2USrRn+lqZiAcbgPHyBU298or3EaiRX4GfLV/vO4XcN1l9Yi6nAdu1NjdLtyyiXXctG5FtIdbYRq8BkKzYI+GBjT2r8gu2jNXNA7bTDEuWKKr2gHNqSutM8Czz4h+tCIjEU7jAeFek8+8bWLaKB6D0JHeSxMCQNjDJqxkEKxFLrJ5MIBqviOzaClzpViUFIbDErpGPmQ2BWKOVJaacnsGvvTWistqwel5VK64AMGJVHgMB4V0yZx7rSKkTT4PQiCQeZERz3FuNzzWAL+76vJf5r8p8l/mh4DAQ==";
const registryCache = new WeakMap();
const BAD_STATES = new Set(["unknown", "unavailable"]);
const MAINTENANCE_THRESHOLD = 10;
const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[c]));

// Semantic role -> existing registry unique-ID suffix. Entity names may change.
const ROLES = {
  vacuum: ["vacuum", "vacuum"], warnings: ["sensor", "h15_property_4_1"], errors: ["sensor", "h15_property_4_2"],
  clean_empty: ["binary_sensor", "h15_warn_0_1"], clean_empty_error: ["binary_sensor", "h15_error_23_1"],
  dirty_missing: ["binary_sensor", "h15_error_11_1"], dirty_full: ["binary_sensor", "h15_error_12_1"],
  dirty_tank_status: ["sensor", "h15_property_4_6"],
  dirty_cleaning: ["binary_sensor", "h15_warn_8_1"], dirty_blocked: ["binary_sensor", "h15_error_28_1"],
  battery: ["sensor", "h15_property_3_1"], work: ["sensor", "h15_property_1_28"],
  online: ["binary_sensor", "online"], charging: ["binary_sensor", "charging"],
  clean_progress: ["sensor", "h15_property_1_29"], dry_progress: ["sensor", "h15_property_1_30"],
  clean_count: ["sensor", "h15_property_1_54"], runtime: ["sensor", "h15_property_1_53"],
  filter: ["sensor", "consumable_filter"], brush: ["sensor", "consumable_front_brush"],
  filter_worn: ["binary_sensor", "h15_warn_6_1"], brush_worn: ["binary_sensor", "h15_warn_4_1"],
  mode: ["select", "h15_setting_16_7"], suction: ["select", "h15_setting_16_1"],
  water: ["select", "h15_setting_16_2"], hot_water: ["select", "h15_setting_16_8"],
  wash_mode: ["select", "h15_setting_1_8"], dry_mode: ["select", "h15_setting_1_10"],
  traction: ["select", "h15_setting_23_1"], detergent: ["select", "h15_setting_1_67"],
  moisture: ["select", "h15_setting_26_3"], arm: ["select", "h15_setting_24_1"],
  arm_smart: ["switch", "h15_setting_24_1_bit_0"], arm_hot: ["switch", "h15_setting_24_1_bit_3"],
  arm_suction: ["switch", "h15_setting_24_1_bit_2"], arm_custom: ["switch", "h15_setting_24_1_bit_4"],
  language: ["select", "h15_setting_1_17"], temperature: ["select", "h15_setting_25_1"],
  return_wash: ["select", "h15_setting_1_81"], return_dry: ["select", "h15_setting_1_82"],
  scheduled_wash: ["select", "h15_setting_1_75"], scheduled_dry: ["select", "h15_setting_1_83"],
  repeat: ["select", "h15_setting_1_77"], schedule_time: ["number", "h15_setting_1_76"],
  volume: ["number", "h15_setting_1_14"], custom: ["switch", "h15_setting_16_6"],
  auto_wash: ["switch", "h15_setting_1_7"], auto_dry: ["switch", "h15_setting_1_9"],
  smart_dry: ["switch", "h15_setting_26_1"], protection: ["switch", "h15_setting_26_2"],
  timed_dry: ["switch", "h15_setting_1_11"],
  start_clean: ["button", "h15_command_start_self_clean"], resume_clean: ["button", "h15_command_resume_self_clean"],
  stop_clean: ["button", "h15_command_stop_self_clean"], start_dry: ["button", "h15_command_start_self_dry"],
  stop_dry: ["button", "h15_command_stop_self_dry"], reset_filter: ["button", "h15_command_reset_filter"],
  reset_brush: ["button", "h15_command_reset_front_brush"],
  clean_today: ["sensor", "h15_clean_time_today"], clean_week: ["sensor", "h15_clean_time_week"],
  clean_sessions: ["sensor", "h15_clean_sessions_week"], last_clean: ["sensor", "h15_last_session"],
  firmware: ["update", "h15_firmware"],
};
const TEXT = {
  he: {
    editor_logo: "לוגו (אופציונלי, כתובת מקומית)",
    operation: "תפעול", status: "מצב המכשיר", maintenance: "תחזוקה", battery: "סוללה", work: "פעולה נוכחית",
    online: "חיבור לרשת", charging: "טעינה", connected: "מחובר", disconnected: "מנותק", yes: "כן", no: "לא",
    unknown: "לא ידוע", unavailable: "לא זמין", mode: "מצב ניקוי", suction: "עוצמת שאיבה", water: "כמות מים",
    hot_water: "חימום מים", wash_mode: "מצב ניקוי עצמי", dry_mode: "מצב ייבוש", volume: "עוצמת קול",
    silent: "שקט", low: "נמוך", high: "גבוה", custom: "ניקוי מותאם אישית", auto_wash: "ניקוי וייבוש בחזרה למעמד",
    auto_dry: "ייבוש מברשת אוטומטי", smart_dry: "ייבוש חכם", protection: "הגנה מפני לחות", timed_dry: "ייבוש מתוזמן",
    traction: "הנעה", detergent: "יחס חומר ניקוי", moisture: "רגישות לחות", arm: "מצבי הזרוע", language: "שפת קול",
    temperature: "טמפרטורת ברירת מחדל", return_wash: "ניקוי בחזרה למעמד", return_dry: "ייבוש בחזרה למעמד",
    scheduled_wash: "ניקוי מתוזמן", scheduled_dry: "ייבוש מתוזמן", repeat: "חזרה על תזמון", schedule_time: "שעת תזמון",
    start_clean: "ניקוי עצמי", resume_clean: "המשך ניקוי", stop_clean: "עצירת ניקוי", start_dry: "הפעלת ייבוש", stop_dry: "עצירת ייבוש",
    arm_smart: "זרוע — מצב חכם", arm_hot: "זרוע — מים חמים", arm_suction: "זרוע — שאיבה", arm_custom: "זרוע — מותאם אישית",
    device_type: "סוג מכשיר", device: "מכשיר", profile_note: "שינוי סוג המכשיר מאפס את בחירת הישויות הידנית. עם האינטגרציה Dreame Wet & Dry Vacuum הכול נמצא לבד; במכשיר של אינטגרציה אחרת בוחרים למטה ישות לכל חיווי.",
    filter: "פילטר", brush: "מברשת גליל", reset_filter: "איפוס פילטר", reset_brush: "איפוס מברשת",
    clean_progress: "התקדמות ניקוי עצמי", dry_progress: "התקדמות ייבוש", clean_count: "מספר ניקיונות", runtime: "זמן עבודה מצטבר",
    advanced: "הגדרות נוספות ותזמון", alerts: "התראות פעילות", no_alerts: "אין התראות פעילות מדווחות",
    alert_unknown: "חלק מחיוויי ההתראות אינם זמינים; אין להסיק שהמכשיר ללא תקלות.",
    remaining: "נותרו", reset_confirm: "לאפס את מונה התחזוקה במכשיר? יש לאשר רק אחרי החלפה או תחזוקה לפי הוראות היצרן.",
    cancel: "ביטול", confirm: "אישור איפוס", waiting: "הפקודה נשלחה; ממתינים לדיווח המכשיר.",
    tab_home: "בית", tab_cleaning: "ניקוי", tab_device: "מכשיר", tab_record: "היסטוריה", tab_accessories: "אביזרים",
    sec_mode: "מצב ניקוי", dirt_level: "רמת לכלוך היום", dirt_light: "קל", dirt_moderate: "בינוני", dirt_heavy: "כבד",
    cleaning_record: "היסטוריית ניקוי", clean_today: "זמן ניקוי היום", clean_week: "זמן ניקוי (7 ימים)", clean_sessions: "ניקויים (7 ימים)", last_clean: "ניקוי אחרון", firmware: "קושחה", update_available: "עדכון זמין", empty: "אין נתונים זמינים להצגה בקבוצה זו.",
    setup: "לא נמצא מכשיר יחיד התואם לסוג שנבחר. יש להגדיר device_id או entity בכרטיס.",
    registry_error: "אין גישה לרשימת הישויות. אפשר להגדיר entities ידנית או לנסות שוב.", retry: "נסה שוב",
    offline: "המכשיר אינו מדווח כמחובר; פקדי התפעול מושבתים.", loading: "טוען את המכשיר…", error: "הפעולה נכשלה",
    schedule_note: "לפי אזור הזמן של המכשיר. לתזמון חדש: קבע שעה ואז חזרה.",
    cleaning_settings: "הגדרות ניקוי", wash_settings: "ניקוי וייבוש", device_settings: "הגדרות המכשיר",
    back: "חזרה", save: "אישור בחירה",
    tanks: "מיכלי מים", parts: "חלקים מתכלים", clean_tank: "מיכל מים נקיים", dirty_tank: "מיכל מים מלוכלכים",
    clean_empty: "התראת מים נקיים חסרים", clean_empty_error: "התראת מים נקיים חסרים",
    dirty_missing: "מיכל חסר", dirty_full: "מיכל מלא — יש לרוקן", dirty_cleaning: "נדרש ניקוי", dirty_blocked: "סתימה במיכל",
    tank_no_alert: "אין התראה מדווחת", tank_normal: "תקין", tank_note: "לא מדווח אחוז או מפלס רציף; המצב מבוסס על חיוויי המכשיר שאומתו.",
    tank_partial: "חלק מחיוויי המיכל אינם זמינים.", fault_reported: "המכשיר מדווח על תקלה", warning_reported: "המכשיר מדווח על אזהרה",
    show_maintenance: "פתיחת תחזוקה", native: "חלון המכשיר המובנה",
    warnings: "אזהרות", errors: "שגיאות", vacuum: "ישות השואב הראשית", editor_title: "כותרת", editor_language: "שפת הכרטיס", editor_height: "גובה קבוע לכרטיס (פיקסלים, ריק = אוטומטי)",
    automatic: "אוטומטי", editor_entities: "בחירת ישויות ידנית",
    editor_note: "השאר אוטומטי לזיהוי מהמכשיר, או בחר לכל חיווי ישות מתאימה. ההגדרה משנה רק את הכרטיס.",
    filter_worn: "התראת שחיקת פילטר", brush_worn: "התראת שחיקת מברשת",
    maintenance_required: "נדרשת תחזוקה — ניקוי או החלפה", maintenance_counter_ok: "היתרה מעל סף התחזוקה",
    maintenance_percent_unknown: "אין אחוז יתרה מאומת", maintenance_hours_unknown: "האחוז לא זמין; מוצגת יתרת הזמן שהמכשיר מדווח", maintenance_due: "נדרשת תחזוקה",
  },
  en: {
    editor_logo: "Logo (optional, local URL)",
    operation: "Operation", status: "Device status", maintenance: "Maintenance", battery: "Battery", work: "Current activity",
    online: "Connectivity", charging: "Charging", connected: "Connected", disconnected: "Disconnected", yes: "Yes", no: "No",
    unknown: "Unknown", unavailable: "Unavailable", mode: "Cleaning mode", suction: "Suction", water: "Water level",
    hot_water: "Hot water", wash_mode: "Self-cleaning mode", dry_mode: "Drying mode", volume: "Voice volume",
    silent: "Silent", low: "Low", high: "High", custom: "Personalized cleaning", auto_wash: "Wash & dry on return",
    auto_dry: "Auto roller drying", smart_dry: "Smart drying", protection: "Moisture protection", timed_dry: "Timed drying",
    traction: "Traction", detergent: "Cleaning solution ratio", moisture: "Moisture sensitivity", arm: "Lifting arm modes", language: "Voice language",
    temperature: "Default temperature", return_wash: "Return wash mode", return_dry: "Return dry mode",
    scheduled_wash: "Scheduled wash mode", scheduled_dry: "Scheduled dry mode", repeat: "Schedule repeat", schedule_time: "Scheduled time",
    start_clean: "Self-clean", resume_clean: "Resume cleaning", stop_clean: "Stop cleaning", start_dry: "Start drying", stop_dry: "Stop drying",
    arm_smart: "Lifting arm — Smart", arm_hot: "Lifting arm — Hot Water", arm_suction: "Lifting arm — Suction", arm_custom: "Lifting arm — Custom",
    device_type: "Device type", device: "Device", profile_note: "Changing device type resets manual entity selections. With the Dreame Wet & Dry Vacuum integration everything is found by itself; for a device of another integration, choose an entity for each indicator below.",
    filter: "Filter", brush: "Roller brush", reset_filter: "Reset filter", reset_brush: "Reset brush",
    clean_progress: "Self-cleaning progress", dry_progress: "Drying progress", clean_count: "Clean count", runtime: "Total working time",
    advanced: "More settings & scheduling", alerts: "Active alerts", no_alerts: "No reported active alerts",
    alert_unknown: "Some alert states are unavailable; this does not prove the device is fault-free.",
    remaining: "remaining", reset_confirm: "Reset this maintenance counter on the device? Confirm only after replacement or manufacturer-recommended maintenance.",
    cancel: "Cancel", confirm: "Confirm reset", waiting: "Command sent; waiting for device telemetry.",
    tab_home: "Home", tab_cleaning: "Cleaning", tab_device: "Device", tab_record: "Record", tab_accessories: "Accessories",
    sec_mode: "Cleaning mode", dirt_level: "Dirt level today", dirt_light: "Light", dirt_moderate: "Moderate", dirt_heavy: "Heavy",
    cleaning_record: "Cleaning record", clean_today: "Cleaning time today", clean_week: "Cleaning time (7 days)", clean_sessions: "Sessions (7 days)", last_clean: "Last cleaning", firmware: "Firmware", update_available: "update available", empty: "No data available for this section.",
    setup: "No single H15 found. Set device_id or entity in this card.",
    registry_error: "Cannot access the entity registry. Configure entities manually or retry.", retry: "Retry",
    offline: "Device is not reporting online; operation controls are disabled.", loading: "Loading device…", error: "Action failed",
    schedule_note: "Uses the device timezone. For a new schedule: set time, then repeat.",
    cleaning_settings: "Cleaning settings", wash_settings: "Wash & dry", device_settings: "Device settings",
    back: "Back", save: "Confirm selection",
    tanks: "Water tanks", parts: "Parts", clean_tank: "Clean water tank", dirty_tank: "Used water tank",
    clean_empty: "Clean water shortage alert", clean_empty_error: "Clean water shortage alert",
    dirty_missing: "Tank missing", dirty_full: "Tank full — empty it", dirty_cleaning: "Cleaning required", dirty_blocked: "Tank blockage",
    tank_no_alert: "No reported alert", tank_normal: "Normal", tank_note: "No percentage or continuous water level is reported; status uses verified device indicators.",
    tank_partial: "Some tank indicators are unavailable.", fault_reported: "Device reports a fault", warning_reported: "Device reports a warning",
    show_maintenance: "Open maintenance", native: "Native device dialog",
    warnings: "Warnings", errors: "Errors", vacuum: "Primary vacuum entity", editor_title: "Title", editor_language: "Card language", editor_height: "Fixed card height (px, empty = automatic)",
    automatic: "Automatic", editor_entities: "Manual entity selection",
    editor_note: "Leave Automatic to discover from the device, or choose an entity for each indicator. This only changes the card.",
    filter_worn: "Filter wear alert", brush_worn: "Brush wear alert",
    maintenance_required: "Maintenance required — clean or replace", maintenance_counter_ok: "Remaining life above maintenance threshold",
    maintenance_percent_unknown: "No verified remaining percentage", maintenance_hours_unknown: "Percentage unavailable; showing time reported by the device", maintenance_due: "Maintenance required",
  },
};

// Names below are copied from the Dreamehome w2449e plugin string tables (en/he)
// so the card reads exactly like the app.
Object.assign(TEXT.en, {
  tab_mop: "Mopping Mode", tab_washdry: "Wash & Dry", tab_devset: "Device Settings",
  custom: "Custom Mode", customize: "Customize Settings", mode: "Customize Settings", suction: "Suction Setting", water: "Water Level",
  hot_water: "Hot Water Temperature", temperature: "Set Hot Water Mode",
  auto_dry: "Auto Roller Brush Drying", smart_dry: "Smart Drying", wash_dry_mode: "Set Wash & Dry Mode",
  wash_mode: "Self-Cleaning Settings", dry_mode: "Drying Settings", auto_wash: "Return to Automatic Wash & Dry",
  protection: "Smart Moisture Protection", advanced: "Advanced Settings", repeat: "Scheduled roller brush Wash & Dry",
  schedule_time: "Start Time", moisture: "Roller Brush Moisture Detection",
  voice_settings: "Voice Assistant and Volume Settings", language: "Voice Assistant", volume: "Adjust volume",
  traction: "GlideWheel Traction Settings", arm: "Lifting Robotic Arm Settings", detergent: "Cleaning Solution Ratio Settings",
  firmware: "Firmware Upgrade", cleaning_record: "Cleaning Record",
  start_clean: "Self-Cleaning", stop_clean: "End Self-Cleaning", resume_clean: "Continue Self-Cleaning",
  start_dry: "Drying", stop_dry: "End Drying",
  arm_smart: "Smart Mode", arm_hot: "Hot Water Mode", arm_suction: "Suction Mode", arm_custom: "Custom Mode",
});
Object.assign(TEXT.he, {
  tab_mop: "מצב ניגוב", tab_washdry: "שטיפה וייבוש", tab_devset: "הגדרות המכשיר",
  custom: "מצב התאמה אישית", customize: "הגדרות מותאמות אישית", mode: "הגדרות מותאמות אישית", suction: "עוצמת שאיבה", water: "רמת המים",
  hot_water: "טמפרטורת המים החמים", temperature: "הגדרת מצב מים חמים",
  auto_dry: "ייבוש עצמי אוטומטי של המברשת", smart_dry: "ייבוש חכם", wash_dry_mode: "מצב שטיפה עצמית וייבוש",
  wash_mode: "הגדרות לניקוי עצמי", dry_mode: "הגדרות ייבוש", auto_wash: "החזרה לשטיפה ולייבוש אוטומטיים",
  protection: "הגנת לחות חכמה", advanced: "הגדרות מתקדמות", repeat: "מברשת רולר יבשה לשטיפה מתוזמנת",
  schedule_time: "זמן התחלה", moisture: "זיהוי לחות במברשת הגלגלית",
  voice_settings: "הנחיה קולית ועוצמת קול", language: "הנחיה קולית", volume: "התאמת עוצמת הקול",
  traction: "התאמת כוח הנעה עצמית", arm: "מתג זרוע רובוטית להרמה", detergent: "הגדרות יחס תמיסת הניקוי",
  firmware: "שדרוג הקושחה", cleaning_record: "היסטוריית הניקיון",
  start_clean: "ניקוי עצמי", stop_clean: "ניקוי עצמי הסתיים", resume_clean: "מתליל מחדש ניקוי עצמי",
  start_dry: "ייבוש", stop_dry: "הייבוש הסתיים",
  arm_smart: "מצב חכם", arm_hot: "מצב מים חמים", arm_suction: "מצב יניקה", arm_custom: "מצב התאמה אישית",
});
const OPTION_HE = {
  mode: { "Quiet Mode": "מצב שקט", "Turbo Mode": "מצב טורבו", "Personalized Mode": "מצב מותאם אישית" },
  suction: { Gentle: "חלשה", Standard: "רגיל", Strong: "גבוהה" },
  water: { Standard: "רגיל", High: "רטובה", "Slightly dry": "יבשה מעט" },
  hot_water: { Off: "כבוי", Mild: "עדין", Standard: "רגיל", Thermal: "תרמי" },
  temperature: { Mild: "עדין", Standard: "רגיל", Thermal: "תרמי" },
  wash_mode: { "Auto-Adjust": "התאמה אוטומטית", Standard: "רגיל", "Deep-Clean": "ניקוי עמוק" },
  dry_mode: { "Super-Speed": "מהירות סופר-גבוהה", "High-Speed": "מהירות גבוהה" },
  traction: { Gentle: "עדין", Balanced: "מתון", Turbo: "טורבו" },
  moisture: { "Low Sensitivity": "רגישות נמוכה", "Medium Sensitivity": "רגישות בינונית", "High Sensitivity": "רגישות גבוהה" },
  repeat: { None: "ללא", Once: "פעם אחת", "Whole Week": "שבוע שלם", Weekday: "ימי עבודה", Weekends: "ימי מנוחה" },
  detergent: { "Smart Mode": "פרופורציות חכמות", "Powerful stain removal": "מסיר כתמים עוצמתי" },
  language: { English: "אנגלית", German: "גרמנית", French: "צרפתית", Italian: "איטלקית", Spanish: "ספרדית", Dutch: "הולנדית", Portuguese: "פורטוגזית" },
};

const H14_ROLES = {
  battery: ["sensor", "battery"], work: ["sensor", "status"],
  online: ["binary_sensor", "online"], charging: ["binary_sensor", "charging"],
  clean_progress: ["sensor", "level_washing"], dry_progress: ["sensor", "level_drying"],
  clean_count: ["sensor", "total_clean_count"], runtime: ["sensor", "total_time"],
  filter: ["sensor", "consumable_filter"], brush: ["sensor", "consumable_front_brush"],
  errors: ["sensor", "error"], warnings: ["sensor", "warn"],
  clean_empty: ["binary_sensor", "clean_water_empty"],
  dirty_full: ["binary_sensor", "dirty_tank_full"], dirty_missing: ["binary_sensor", "dirty_tank_missing"],
  dirty_cleaning: ["binary_sensor", "dirty_tank_not_clean"],
  suction: ["number", "clean_power"], water: ["number", "clean_water"], volume: ["number", "volume"],
  traction: ["select", "power_wheel"], custom: ["switch", "custom_switch"],
  auto_wash: ["switch", "auto_backwash"], auto_dry: ["switch", "auto_dry_switch"],
  timed_dry: ["switch", "time_dry_after_clean"],
  start_clean: ["button", "start_self_clean"], start_dry: ["button", "start_self_dry"],
};
// The integration keys these H14 sensors by their Dreame property
// ("<cloud id>_3.1"), not by name ("<cloud id>_battery"). Try both.
const H14_UNIQUE_ID_ALIASES = {
  battery: ["3.1"], work: ["2.1"], clean_progress: ["1.29"], dry_progress: ["1.30"],
  clean_count: ["1.54"], runtime: ["1.53"], errors: ["4.2"], warnings: ["4.1"],
};
function deviceProfile(device, entries = []) {
  if (!device) return undefined;
  const model = String(device.model || "").toLowerCase();
  if (model.includes("w2449e") || model === "h15 pro heat") return "H15";
  if (model.includes("w2306") || /^h14(?: pro)?$/.test(model)) return "H14";
  const ids = entries.filter((e) => e.device_id === device.id && e.platform === DREAME_DOMAIN).map((e) => e.unique_id || "");
  if (ids.some((id) => /_h15_(property|setting|command)_/.test(id))) return "H15";
  if (ids.some((id) => /_(battery|status|clean_power)$/.test(id))) return "H14";
  return undefined;
}
function profileRoles(profile) { return profile === "H14" ? H14_ROLES : ROLES; }

function validateConfig(config) {
  if (!config || typeof config !== "object") throw new Error("Invalid card configuration");
  if (config.model && !["H15", "H14", "auto"].includes(config.model)) throw new Error("model must be H15, H14 or auto");
  const roles = profileRoles(config.model);
  const entities = config.entities || {};
  for (const [role, id] of Object.entries(entities)) {
    if (!roles[role] || typeof id !== "string" || !id.startsWith(`${roles[role][0]}.`) && !(config.model === "auto" && H14_ROLES[role] && id.startsWith(`${H14_ROLES[role][0]}.`))) {
      throw new Error(`Invalid entity for role: ${role}`);
    }
  }
  if (config.image && config.image !== "none" && (typeof config.image !== "string" || !/^\/(?:local|api|hacsfiles)\/[^?#\s]+(?:\?[^#]*)?$/.test(config.image))) {
    throw new Error("image must be a local /local/, /api/ or /hacsfiles/ URL");
  }
  if (config.logo && config.logo !== "none" && (typeof config.logo !== "string" || !/^\/(?:local|api|hacsfiles)\/[^?#\s]+(?:\?[^#]*)?$/.test(config.logo))) {
    throw new Error("logo must be a local /local/, /api/ or /hacsfiles/ URL");
  }
  if (config.height !== undefined && !(Number(config.height) >= 0)) throw new Error("height must be a number of pixels");
  if (config.language && !["he", "en"].includes(config.language)) throw new Error("language must be he or en");
  return { ...config, entities: { ...entities } };
}

/** A device of the Dreame Wet & Dry Vacuum integration (found and mapped automatically). */
function isDreameDevice(device, entries) {
  return !!device && entries.some((e) => e.device_id === device.id && e.platform === DREAME_DOMAIN);
}

function resolveDevice(config, devices, entries) {
  const requested = config.model || "H15";
  const matches = (device) => device && (requested === "auto" ? !!deviceProfile(device, entries) : deviceProfile(device, entries) === requested) &&
    isDreameDevice(device, entries);
  // A device of another integration is used only when the card names it (device or main entity); its entities are
  // then set in the card. With the Dreame integration everything is found automatically.
  const other = (device) => !!device && !isDreameDevice(device, entries) && requested !== "auto";
  if (config.device_id) return devices.find((d) => d.id === config.device_id && (matches(d) || other(d)));
  if (config.entity) {
    const entry = entries.find((e) => e.entity_id === config.entity);
    return devices.find((d) => d.id === entry?.device_id && (matches(d) || other(d)));
  }
  const candidates = devices.filter(matches);
  return candidates.length === 1 ? candidates[0] : undefined;
}

function resolveRoles(device, entries, overrides = {}, profile = deviceProfile(device, entries)) {
  const result = {};
  const cloudID = device?.identifiers?.find(([domain]) => domain === DREAME_DOMAIN)?.[1];
  if (cloudID) {
    const roles = profileRoles(profile);
    for (const [role, [domain, suffix]] of Object.entries(roles)) {
      const suffixes = ["filter", "brush"].includes(role) ? [`${suffix}_percent`, suffix] : [suffix];
      if (roles === H14_ROLES) suffixes.push(...(H14_UNIQUE_ID_ALIASES[role] || []));
      const entry = suffixes.map((candidate) => entries.find((e) => e.device_id === device.id && e.platform === DREAME_DOMAIN &&
        e.unique_id === `${cloudID}_${candidate}` && e.entity_id.startsWith(`${domain}.`) && !e.disabled_by && !e.hidden_by)).find(Boolean);
      if (entry) result[role] = entry.entity_id;
    }
  }
  // Display-only sensors can use helpers; write controls must belong
  // to the currently selected device (its Dreame entities, for a Dreame device), never another network appliance.
  const safeOverrides = {};
  const dreame = isDreameDevice(device, entries);
  for (const [role, entityId] of Object.entries(overrides)) {
    const domain = profileRoles(profile)[role]?.[0];
    if (["button", "select", "switch", "number"].includes(domain)) {
      if (!device || !entries.some((entry) => entry.device_id === device.id && (!dreame || entry.platform === DREAME_DOMAIN) &&
        entry.entity_id === entityId && !entry.disabled_by && !entry.hidden_by)) continue;
    }
    safeOverrides[role] = entityId;
  }
  return { ...result, ...safeOverrides };
}

function isUsable(state, domain) {
  // Unpressed HA buttons legitimately have state 'unknown'.
  return !!state && state.state !== "unavailable" && (domain === "button" || state.state !== "unknown");
}

function serviceFor(role, state, value, roles = ROLES) {
  const domain = roles[role]?.[0];
  if (!domain || !isUsable(state, domain)) throw new Error("Entity unavailable");
  if (domain === "button") return [domain, "press", {}];
  if (domain === "select") {
    if (!state.attributes.options?.includes(value)) throw new Error("Unsupported option");
    return [domain, "select_option", { option: value }];
  }
  if (domain === "switch") {
    if (!["on", "off"].includes(state.state) || typeof value !== "boolean") throw new Error("Unknown switch state");
    return [domain, value ? "turn_on" : "turn_off", {}];
  }
  if (domain === "number") {
    const number = Number(value);
    const { min, max, step } = state.attributes;
    if (!Number.isFinite(number) || !Number.isFinite(min) || !Number.isFinite(max) || !(step > 0) ||
      number < min || number > max || Math.abs((number - min) / step - Math.round((number - min) / step)) > 1e-6 ||
      (role === "volume" && roles === ROLES && ![0, 30, 60].includes(number))) throw new Error("Unsupported number value");
    return [domain, "set_value", { value: number }];
  }
  throw new Error("Read-only entity");
}

// H15 Pro Heat photo shipped next to the card (HACS installs both into www/community/dreame-device-card/).
const DEFAULT_H15_IMAGE = "/local/community/dreame-device-card/h15_pro_heat_app.png?v=1.2.7";
const DEVICE_ART = `<svg viewBox="0 0 200 300" aria-hidden="true">
  <defs><linearGradient id="body"><stop stop-color="#24272c"/><stop offset=".5" stop-color="#525960"/><stop offset="1" stop-color="#202329"/></linearGradient></defs>
  <ellipse cx="100" cy="276" rx="74" ry="12" fill="currentColor" opacity=".08"/>
  <path d="M94 125V27c0-20 24-20 24-4v37" fill="none" stroke="#7b8389" stroke-width="11" stroke-linecap="round"/>
  <path d="M74 112q26-14 52 0v126H74Z" fill="url(#body)" stroke="#7b8389"/>
  <rect x="79" y="139" width="42" height="75" rx="13" fill="#191c22" opacity=".65"/>
  <ellipse cx="100" cy="112" rx="26" ry="9" fill="#434a50"/>
  <ellipse cx="100" cy="111" rx="12" ry="4" fill="none" stroke="var(--primary-color)" stroke-width="2"/>
  <path d="M79 221h42v25H79" fill="#383e44"/><rect x="43" y="240" width="114" height="32" rx="13" fill="url(#body)" stroke="#7b8389"/>
  <rect x="50" y="255" width="100" height="7" rx="3" fill="var(--primary-color)" opacity=".8"/>
</svg>`;

// Update the card in place instead of rebuilding it. Themes style cards through card-mod,
// which attaches to the card's ha-card once and keeps its styles in the shadow root, so the
// ha-card must stay. Everything else is updated node by node as well: an element whose tag is
// unchanged is kept and only its changed attributes and text are written, so a state change
// (or opening a pop-up) no longer replaces every button, icon and the <style>. Replacing them
// made the buttons flash white (drawn unstyled for a moment) on top of the theme's glass.
// Form fields are replaced only when their markup changes, so their typed value follows the
// markup exactly as before.
function paintShadow(root, html) {
  if (!root.children || ![...root.children].some((n) => n.localName === "ha-card")) {
    root.innerHTML = html;
    return;
  }
  const tpl = document.createElement("template");
  tpl.innerHTML = html;
  const ours = (parent) => [...parent.childNodes].filter((n) => n.localName !== "card-mod");
  const isField = (n) => n.localName === "input" || n.localName === "select" || n.localName === "textarea";
  const sync = (have, want) => {
    if (have.nodeType !== want.nodeType || have.localName !== want.localName) { have.replaceWith(want); return; }
    if (have.nodeType !== 1) { if (have.nodeValue !== want.nodeValue) have.nodeValue = want.nodeValue; return; }
    if (isField(have)) { if (have.outerHTML !== want.outerHTML) have.replaceWith(want); return; }
    for (const a of [...have.attributes]) if (!want.hasAttribute(a.name)) have.removeAttribute(a.name);
    for (const a of [...want.attributes]) if (have.getAttribute(a.name) !== a.value) have.setAttribute(a.name, a.value);
    children(have, want);
  };
  const children = (have, want) => {
    const next = ours(want);
    const current = ours(have);
    next.forEach((w, i) => { if (current[i]) sync(current[i], w); else have.append(w); });
    for (const extra of current.slice(next.length)) extra.remove();
  };
  children(root, tpl.content);
}

class DreameDeviceCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._tab = "mop";
    this._roles = {};
    this._entries = [];
    this._alerts = [];
    this._pending = false;
    this._message = "";
    this._generation = 0;
    this._discoverySerial = 0;
    this._scrollPositions = new Map();
    this._scrolling = false;
    this.shadowRoot.addEventListener("error", (event) => {
      if (event.target?.classList?.contains("dreame-wordmark")) {
        // Kept in the markup (not only on the element), so later in-place updates keep the fallback.
        this._logoFailed = true;
        event.target.parentElement?.classList.add("logo-failed");
      }
      // Bundled photo missing (e.g. a manual install without it): fall back to the drawing.
      if (event.target?.classList?.contains("device-photo") && !this._config?.image) { this._photoFailed = true; this._render(); }
    }, true);
    this.shadowRoot.addEventListener("click", (event) => this._click(event));
    this.shadowRoot.addEventListener("keydown", (event) => { const el = event.target; if ((event.key === "Enter" || event.key === " ") && el?.dataset?.more && el.localName !== "button") { event.preventDefault(); el.click(); } });
    this.shadowRoot.addEventListener("change", (event) => this._change(event));
    this.shadowRoot.addEventListener("focusout", () => queueMicrotask(() => this._render()));
    this.shadowRoot.addEventListener("scroll", (event) => this._onScroll(event), { capture: true, passive: true });
  }
  disconnectedCallback() {
    for (const unsubscribe of this._registryUnsubscribers || []) unsubscribe();
    this._registryUnsubscribers = []; this._registryConnection = undefined; clearTimeout(this._scrollIdle); this._scrolling = false; }
  _viewKey() { return `${this._tab}/${this._settings || ""}/${this._choice || ""}`; }
  _onScroll(event) {
    if (event.target.id !== "device-panel") return;
    this._scrolling = true;
    this._scrollPositions.set(this._renderedView || this._viewKey(), event.target.scrollTop);
    clearTimeout(this._scrollIdle);
    this._scrollIdle = setTimeout(() => {
      this._scrolling = false;
      if (this._renderDeferred) { this._renderDeferred = false; this._render(); }
    }, 180);
  }
  setConfig(config) {
    this._config = validateConfig(config);
    const height = Number(this._config.height);
    // Optional fixed height: every tab keeps the same card size and the panel scrolls.
    this.toggleAttribute?.("fixed-height", height > 0);
    if (height > 0) this.style?.setProperty("--dreame-card-height", `${height}px`); else this.style?.removeProperty("--dreame-card-height");
    this._generation++;
    this._discoverySerial++;
    this._pending = false; // A previous device's unfinished command is obsolete.
    this._roles = this._config.entities;
    this._detectedProfile = undefined;
    this._device = undefined;
    this._alerts = [];
    this._resolved = false;
    this._resolving = false;
    this._registryError = "";
    this._message = "";
    this._confirm = undefined;
    this._settings = undefined;
    this._choice = undefined;
    this._scrollPositions.clear();
    this._renderedView = undefined;
    this._renderedHTML = undefined;
    if (this._hass) this._discover(true);
    this._render();
  }
  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    const scheme = hass?.themes?.darkMode ? "dark" : "light"; // lists open in HA's dark/light mode
    if (this.style && this.style.colorScheme !== scheme) this.style.colorScheme = scheme;
    this._watchRegistry();
    if (this._config && !this._resolved && !this._resolving) this._discover();
    if (!first && this._resolved && !this._relevantChanged(hass)) return;
    this._render();
  }
  // Home Assistant hands every card a new hass object on each state change anywhere in the
  // house (several times a second). Rebuilding the card each time costs CPU, makes icons flash
  // and can swallow taps, so only redraw when one of this card's own entities or the language
  // changed (and at least every 30 s, for anything shown relative to the current time).
  _relevantChanged(hass) {
    const seen = this._seen || {};
    const next = { __lang: hass.locale?.language || hass.language, __now: seen.__now || 0 };
    let changed = next.__lang !== seen.__lang || Date.now() - next.__now > 30000;
    for (const id of Object.values(this._roles || {})) {
      if (typeof id !== "string" || !id) continue;
      next[id] = hass.states[id];
      if (next[id] !== seen[id]) changed = true;
    }
    if (changed) next.__now = Date.now();
    this._seen = next;
    return changed;
  }
  _watchRegistry() {
    const connection = this._hass?.connection;
    if (!connection?.subscribeEvents || connection === this._registryConnection) return;
    for (const unsubscribe of this._registryUnsubscribers || []) unsubscribe();
    this._registryUnsubscribers = [];
    this._registryConnection = connection;
    // Reconnects replace the Home Assistant WS connection without changing
    // card config. Always refresh device IDs on the new connection.
    this._resolved = false;
    for (const type of ["entity_registry_updated", "device_registry_updated"]) {
      Promise.resolve(connection.subscribeEvents(() => {
        registryCache.delete(connection);
        if (!this._resolving) this._discover(true);
      }, type)).then((unsubscribe) => {
        if (this._registryConnection === connection) this._registryUnsubscribers.push(unsubscribe);
        else unsubscribe();
      }).catch(() => {});
    }
  }
  getCardSize() { return 8; }
  getGridOptions() { return { columns: 12, min_columns: 6 }; }
  static getStubConfig() { return { title: "Dreame H15 Pro Heat" }; }
  static getConfigElement() { return document.createElement("dreame-device-card-editor"); }
  _t(key) { return TEXT[this._language][key] || key; }
  _opt(role, option) { return (this._language === "he" && OPTION_HE[role]?.[option]) || option; }
  get _language() { return this._config?.language || (this._hass?.language?.startsWith("he") ? "he" : "en"); }
  get _direction() { return this._language === "he" ? "rtl" : "ltr"; }
  _navIcon(back = false) {
    return `mdi:${back ? "arrow" : "chevron"}-${(this._direction === "rtl") === back ? "right" : "left"}`;
  }
  _photo() {
    const image = this._config?.image;
    if (image === "none") return "";
    if (image) return image;
    return this._profile === "H15" && !this._photoFailed ? DEFAULT_H15_IMAGE : "";
  }
  get _profile() { return this._config?.model === "H14" ? "H14" : this._detectedProfile || deviceProfile(this._device) || "H15"; }
  get _roleMap() { return profileRoles(this._profile); }
  _state(role) { return this._hass?.states?.[this._roles[role]]; }
  _online() { return this._state("online")?.state === "on"; }
  _activityTone() {
    if (!this._online()) return "offline";
    if (this._activeAlerts().length || this._reportedCode("errors") > 0 || this._reportedCode("warnings") > 0 || this._state("vacuum")?.state === "error") return "alert";
    const work = this._state("work");
    if (!work || BAD_STATES.has(work.state)) return "unknown";
    const raw = work.attributes.raw_value;
    if ([5, 26, 27, 28, 42].includes(raw)) return "cleaning";
    if ([6, 23, 24, 25, 32, 33, 34, 35].includes(raw)) return "drying";
    if ([11, 12, 30, 31, 37, 43].includes(raw)) return "paused";
    if (raw === 4 || (raw == null && this._state("charging")?.state === "on")) return "charging";
    return "idle";
  }
  _batteryTone() {
    const battery = this._state("battery");
    const value = Number(battery?.state);
    if (!battery || BAD_STATES.has(battery.state) || !Number.isFinite(value) || value < 0 || value > 100) return "unknown";
    return value <= 20 ? "low" : "normal";
  }
  _progressValue() {
    const tone = this._activityTone();
    const role = tone === "cleaning" ? "clean_progress" : tone === "drying" ? "dry_progress" : undefined;
    const state = role && this._state(role);
    if (!state || BAD_STATES.has(state.state)) return undefined;
    const value = Number(state.state);
    return Number.isFinite(value) && value >= 0 && value <= 100 ? value : undefined;
  }
  _contextReady(role) {
    if (this._profile !== "H15") return true;
    if (["mode", "suction", "water", "hot_water"].includes(role) && this._state("custom")?.state !== "on") return false;
    if (["suction", "water"].includes(role) && this._state("mode")?.attributes.raw_value !== 4 && !["Personalized", "Personalized Mode"].includes(this._state("mode")?.state)) return false;
    if (role === "suction" && this._state("hot_water")?.attributes.raw_value !== 0 && this._state("hot_water")?.state !== "Off") return false;
    return true;
  }
  _ready(role) { return this._contextReady(role) && this._online() && !this._pending && isUsable(this._state(role), this._roleMap[role]?.[0]); }
  async _discover(retry = false) {
    this._resolving = true;
    const generation = this._generation;
    const request = ++this._discoverySerial;
    const hass = this._hass;
    const isCurrent = () => generation === this._generation && request === this._discoverySerial && (hass.connection || hass) === (this._hass?.connection || this._hass);
    const cacheKey = hass.connection || hass;
    try {
      if (retry) registryCache.delete(cacheKey);
      // The cached lists hold the entities this configuration needs; another configuration reads its own.
      const key = JSON.stringify([this._config.device_id, this._config.entity, this._config.entities]);
      const cached = registryCache.get(cacheKey);
      if (!cached || cached.key !== key) registryCache.set(cacheKey, { key, lists: quickRegistry(hass, DREAME_DOMAIN, this._config) });
      const [devices, entries] = await registryCache.get(cacheKey).lists;
      if (!isCurrent()) return;
      this._entries = entries;
      this._device = resolveDevice(this._config, devices, entries);
      this._detectedProfile = deviceProfile(this._device, entries) ||
        (this._device && ["H15", "H14"].includes(this._config.model) ? this._config.model : undefined);
      this._roles = resolveRoles(this._device, entries, this._config.entities, this._detectedProfile);
      this._alerts = entries.filter((e) => this._device && e.device_id === this._device.id && e.platform === DREAME_DOMAIN &&
        /^binary_sensor\./.test(e.entity_id) && /_h15_(warn|error)_\d+_\d+$/.test(e.unique_id) && !e.disabled_by && !e.hidden_by);
      this._registryError = "";
    } catch {
      if (!isCurrent()) return;
      registryCache.delete(cacheKey);
      this._registryError = this._t("registry_error");
    } finally {
      if (isCurrent()) {
        this._resolved = true;
        this._resolving = false;
        this._render();
      }
    }
  }
  _value(role) {
    const state = this._state(role);
    if (!state || BAD_STATES.has(state.state)) return this._t(state?.state === "unavailable" ? "unavailable" : "unknown");
    if (role === "online") return this._t(state.state === "on" ? "connected" : state.state === "off" ? "disconnected" : "unknown");
    if (role === "charging") return this._t(state.state === "on" ? "yes" : "no");
    if (this._roleMap?.[role]?.[0] === "select") return this._opt(role, state.state);
    if (role === "firmware") return `${state.attributes.installed_version || ""}${state.state === "on" ? ` · ${this._t("update_available")} ${state.attributes.latest_version || ""}` : ""}`;
    // A time is shown short ("Dec 2, 11:04") so it fits on one line.
    if (state.attributes.device_class === "timestamp" && !Number.isNaN(Date.parse(state.state))) {
      try { return new Date(state.state).toLocaleString(this._hass.locale?.language || this._hass.language || undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); } catch (_) { /* fall through */ }
    }
    if (this._hass.formatEntityState) return this._hass.formatEntityState(state);
    return `${state.state}${state.attributes.unit_of_measurement ? ` ${state.attributes.unit_of_measurement}` : ""}`;
  }
  _metric(role, icon) {
    if (!this._roles[role]) return "";
    const connection = role === "online" ? ` data-connection="${this._state(role)?.state === "on" ? "online" : this._state(role)?.state === "off" ? "offline" : "unknown"}"` : "";
    return `<div class="metric metric-${role}"${connection} data-more="${escapeHTML(this._roles[role])}" role="button" tabindex="0" title="${escapeHTML(this._t(role))}: ${escapeHTML(this._value(role))}"><ha-icon icon="${icon}"></ha-icon><span>${escapeHTML(this._t(role))}</span><strong>${escapeHTML(this._value(role))}</strong></div>`;
  }
  _button(role, icon) {
    if (!this._roles[role]) return "";
    if (["resume_clean", "stop_clean", "stop_dry"].includes(role) &&
      !isUsable(this._state(role), "button")) return "";
    const setting = { start_clean: "wash_mode", start_dry: "dry_mode" }[role];
    const subtitle = setting && this._roles[setting] ? `<small>${escapeHTML(this._value(setting))}</small>` : "";
    return `<button class="action" data-command="${role}" data-active="${(role === "start_clean" && this._activityTone() === "cleaning") || (role === "start_dry" && this._activityTone() === "drying")}" ${this._ready(role) ? "" : "disabled"}><ha-icon icon="${icon}"></ha-icon><span>${escapeHTML(this._t(role))}${subtitle}</span></button>`;
  }
  _control(role) {
    if (!this._roles[role] || !this._state(role) || !this._roleMap[role]) return "";
    if (this._profile === "H15" && ["suction", "water"].includes(role) && !["Personalized", "Personalized Mode"].includes(this._state("mode")?.state) && this._state("mode")?.attributes.raw_value !== 4) return "";
    const state = this._state(role);
    const disabled = this._ready(role) ? "" : "disabled";
    let input = "";
    const label = escapeHTML(this._t(role));
    const options = state.attributes.options || [];
    if (this._roleMap[role][0] === "select") {
      input = `<button class="setting-value" data-setting="${role}" aria-label="${label}" ${disabled || (!options.length ? "disabled" : "")}>${escapeHTML(this._value(role))}<ha-icon icon="mdi:chevron-down"></ha-icon></button>`;
    } else if (this._roleMap[role][0] === "switch") {
      input = `<input aria-label="${label}" type="checkbox" role="switch" data-role="${role}" ${state.state === "on" ? "checked" : ""} ${disabled}>`;
      if (BAD_STATES.has(state.state)) input += `<small>${escapeHTML(this._value(role))}</small>`;
    } else if (role === "volume" && this._profile === "H15") {
      const level = [0, 30, 60].indexOf(Number(state.state));
      const known = !BAD_STATES.has(state.state) && level >= 0;
      const levels = [this._t("silent"), this._t("low"), this._t("high")];
      input = `<div class="volume" dir="${this._direction}"><input dir="${this._direction}" aria-label="${label}" aria-valuetext="${escapeHTML(known ? levels[level] : this._t("unknown"))}" type="range" min="0" max="2" step="1" data-role="volume" value="${known ? level : 0}" ${known ? disabled : "disabled"}>
        <div class="levels">${levels.map((l, i) => `<span class="${known && level === i ? "selected" : ""}">${l}</span>`).join("")}</div>${known ? "" : `<small>${escapeHTML(this._value(role))}</small>`}</div>`;
    } else if (role === "schedule_time") {
      const raw = Number(state.state);
      const time = !BAD_STATES.has(state.state) && Number.isInteger(raw) && raw >= 0 && raw < 86400 ? `${String(Math.floor(raw / 3600)).padStart(2, "0")}:${String(Math.floor(raw / 60) % 60).padStart(2, "0")}` : "";
      input = `<input aria-label="${label}" type="time" step="60" data-role="${role}" value="${time}" ${disabled}>`;
    }
    if (!input && this._roleMap[role][0] === "number") {
      const { min, max, step } = state.attributes;
      const known = !BAD_STATES.has(state.state) && Number.isFinite(Number(state.state));
      input = `<input aria-label="${label}" type="range" min="${escapeHTML(min)}" max="${escapeHTML(max)}" step="${escapeHTML(step)}" data-role="${role}" value="${escapeHTML(known ? state.state : min)}" ${known ? disabled : "disabled"}><small>${escapeHTML(this._value(role))}</small>`;
    }
    return `<div class="row"><span>${label}</span><div class="input">${input}</div></div>`;
  }
  _alertEntries() {
    const entries = [...this._alerts];
    for (const role of ["clean_empty", "clean_empty_error", "dirty_missing", "dirty_full", "dirty_cleaning", "dirty_blocked", "filter_worn", "brush_worn"]) {
      const id = this._roles[role];
      if (id && !entries.some((e) => e.entity_id === id)) entries.push({ entity_id: id, original_name: this._t(role) });
    }
    return entries;
  }
  _activeAlerts() {
    return this._alertEntries().filter((e) => this._hass.states[e.entity_id]?.state === "on");
  }
  _reportedCode(role) {
    const state = this._state(role);
    if (!state || BAD_STATES.has(state.state)) return undefined;
    const raw = state.attributes.raw_value;
    if (!(typeof raw === "number" || typeof raw === "string" && /^\d+$/.test(raw))) return undefined;
    const value = Number(raw);
    return Number.isSafeInteger(value) && value >= 0 ? value : undefined;
  }
  _faultNotice() {
    const active = this._activeAlerts();
    if (!active.length && !(this._reportedCode("errors") > 0) && !(this._reportedCode("warnings") > 0) && this._state("vacuum")?.state !== "error") return "";
    const fault = active.find((e) => /_h15_error_/.test(e.unique_id || "") || ["clean_empty_error", "dirty_missing", "dirty_full", "dirty_blocked"].some((r) => this._roles[r] === e.entity_id));
    const chosen = fault || (this._reportedCode("errors") > 0 || this._state("vacuum")?.state === "error" ? undefined : active[0]);
    const label = chosen ? this._hass.states[chosen.entity_id].attributes.friendly_name || chosen.original_name : this._t(this._reportedCode("errors") > 0 || this._state("vacuum")?.state === "error" ? "fault_reported" : "warning_reported");
    return `<button class="fault-notice" data-tab="maintenance"><ha-icon icon="mdi:alert-circle-outline"></ha-icon><span>${escapeHTML(label)}<small>${this._t("show_maintenance")}</small></span><ha-icon icon="${this._navIcon()}"></ha-icon></button>`;
  }
  _tank(kind) {
    const roles = kind === "clean" ? ["clean_empty", "clean_empty_error"] : ["dirty_full", "dirty_missing", "dirty_blocked", "dirty_cleaning"];
    const active = this._online() ? roles.filter((r) => this._state(r)?.state === "on") : [];
    const complete = this._online() && roles.every((r) => ["on", "off"].includes(this._state(r)?.state));
    const rawTankState = kind === "dirty" && this._online() ? this._state("dirty_tank_status")?.state?.toLowerCase() : undefined;
    const knownTankState = rawTankState === "normal" || rawTankState === "full";
    const tankFull = rawTankState === "full";
    const value = active.length ? [...new Set(active.map((r) => this._t(r)))].join(" · ")
      : knownTankState ? this._t(tankFull ? "dirty_full" : "tank_normal")
        : this._t(complete ? "tank_no_alert" : "unknown");
    const indicatorsComplete = complete || knownTankState;
    // A compact tile; tap it for the tank's own sensor. The notes about what the device reports move to the tooltip.
    const sensor = this._roles[kind === "clean" ? "clean_empty" : this._roles.dirty_tank_status ? "dirty_tank_status" : "dirty_full"];
    const tip = `${this._t(`${kind}_tank`)}: ${value}. ${!indicatorsComplete ? `${this._t("tank_partial")} ` : ""}${this._t("tank_note")}`;
    return `<div class="mtile tank" data-alert="${active.length > 0 || tankFull}" ${sensor ? `data-more="${escapeHTML(sensor)}" role="button" tabindex="0"` : ""} title="${escapeHTML(tip)}"><ha-icon icon="${kind === "clean" ? "mdi:water-outline" : "mdi:water-alert-outline"}"></ha-icon><span class="txt"><span class="k">${this._t(`${kind}_tank`)}</span><span class="v">${escapeHTML(value)}</span></span></div>`;
  }
  _alertList() {
    const active = this._activeAlerts();
    const decoded = [...new Set(["errors", "warnings"].flatMap((role) => {
      const state = this._state(role);
      if (!state || BAD_STATES.has(state.state)) return [];
      const values = state.attributes.active_alerts || state.attributes.alerts || [];
      return Array.isArray(values) ? values.filter((v) => typeof v === "string") : [];
    }))];
    const errorsSensor = this._roles.errors || this._roles.warnings;
    const decodedHTML = decoded.map((text) => `<div class="alert" ${errorsSensor ? `data-more="${escapeHTML(errorsSensor)}" role="button" tabindex="0"` : ""}><ha-icon icon="mdi:alert-outline"></ha-icon>${escapeHTML(text)}</div>`).join("");
    const reported = this._reportedCode("errors") > 0 || this._reportedCode("warnings") > 0 || this._state("vacuum")?.state === "error";
    const missingFault = (this._reportedCode("errors") > 0 || this._state("vacuum")?.state === "error") && !active.some((e) => /_h15_error_/.test(e.unique_id || "") || ["clean_empty_error", "dirty_missing", "dirty_full", "dirty_blocked"].some((r) => this._roles[r] === e.entity_id));
    // No alert entries means no verification, not a healthy device.
    const entries = this._alertEntries();
    const unknown = !entries.length || entries.some((e) => !["on", "off"].includes(this._hass.states[e.entity_id]?.state)) || this._reportedCode("errors") === undefined || this._reportedCode("warnings") === undefined;
    return `${decodedHTML}${!decoded.length && active.length ? active.map((e) => `<div class="alert" data-more="${escapeHTML(e.entity_id)}" role="button" tabindex="0"><ha-icon icon="mdi:alert-outline"></ha-icon>${escapeHTML(this._hass.states[e.entity_id].attributes.friendly_name || e.original_name || e.entity_id)}</div>`).join("") : !decoded.length && reported ? `<div class="alert">${this._t(this._reportedCode("errors") > 0 || this._state("vacuum")?.state === "error" ? "fault_reported" : "warning_reported")}</div>` : !decoded.length ? `<p class="muted">${escapeHTML(this._t("no_alerts"))}</p>` : ""}
      ${active.length && missingFault ? `<div class="alert">${this._t("fault_reported")}</div>` : ""}${unknown ? `<p class="muted">${escapeHTML(this._t("alert_unknown"))}</p>` : ""}`;
  }
  _consumable(role, reset) {
    const state = this._state(role);
    if (!state) return "";
    const { percent, hours, required } = this._maintenanceState(role);
    const value = percent !== undefined ? `${percent}% ${this._t("remaining")}` : hours !== undefined ? `~${hours} h ${this._t("remaining")}` : this._t("unknown");
    // One line per part: its life left as a bar, what that means, and its reset button; tap the line for the sensor.
    const status = this._t(required ? "maintenance_required" : percent === undefined ? hours === undefined ? "maintenance_percent_unknown" : "maintenance_hours_unknown" : "maintenance_counter_ok");
    return `<div class="mtile part" data-maintenance="${required ? "required" : percent === undefined ? "unknown" : "normal"}" data-more="${escapeHTML(this._roles[role])}" role="button" tabindex="0" title="${escapeHTML(`${this._t(role)}: ${value} — ${status}`)}"><ha-icon icon="${role === "filter" ? "mdi:air-filter" : "mdi:brush"}"></ha-icon>
      <span class="txt"><span class="top"><span class="k">${escapeHTML(this._t(role))}</span><span class="v">${escapeHTML(value)}</span></span>${percent !== undefined ? `<span class="bar" role="progressbar" aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100" aria-label="${escapeHTML(this._t(role))}"><i style="width:${percent}%"></i></span>` : ""}<small class="maintenance-status">${status}</small></span>
      ${this._button(reset, "mdi:restart")}</div>`;
  }
  _maintenanceState(role) {
    const state = this._state(role);
    let percent;
    const hours = this._reportedHours(role, state);
    if (state && !BAD_STATES.has(state.state) && state.attributes.full_life_source !== "unknown") {
      // Use verified attributes or an explicitly selected percentage sensor.
      // Never infer a maximum lifetime from the remaining hours.
      const raw = state.attributes.percent_remaining ?? (state.attributes.unit_of_measurement === "%" ? state.state : undefined);
      if (typeof raw === "number" || typeof raw === "string" && /^\d+(\.\d+)?$/.test(raw)) {
        const value = Number(raw);
        if (Number.isFinite(value) && value >= 0 && value <= 100) percent = value;
      }
    }
    return { percent, hours, required: this._state(`${role}_worn`)?.state === "on" || percent !== undefined && percent <= MAINTENANCE_THRESHOLD };
  }
  _reportedHours(role, state) {
    const candidates = [state];
    const registryEntry = this._entries.find((entry) => entry.entity_id === this._roles[role]);
    if (registryEntry?.unique_id?.endsWith("_percent")) {
      const baseUniqueId = registryEntry.unique_id.slice(0, -"_percent".length);
      const base = this._entries.find((entry) => entry.device_id === registryEntry.device_id && entry.unique_id === baseUniqueId && !entry.disabled_by && !entry.hidden_by);
      if (base?.entity_id && this._hass?.states?.[base.entity_id]) candidates.push(this._hass.states[base.entity_id]);
    }
    for (const candidate of candidates) {
      if (!candidate) continue;
      const rawMinutes = candidate.attributes?.minutes_remaining;
      const minutes = rawMinutes === null || rawMinutes === undefined || rawMinutes === "" ? NaN : Number(rawMinutes);
      if (Number.isFinite(minutes) && minutes >= 0) return Math.round(minutes / 60);
      const rawHours = candidate.attributes?.hours_remaining ?? (candidate.attributes?.unit_of_measurement === "h" ? candidate.state : undefined);
      const hours = rawHours === null || rawHours === undefined || rawHours === "" ? NaN : Number(rawHours);
      if (Number.isFinite(hours) && hours >= 0 && !BAD_STATES.has(candidate.state)) return Math.round(hours);
    }
    return undefined;
  }
  _maintenanceNotice() {
    const due = ["filter", "brush"].filter((role) => this._maintenanceState(role).required);
    if (!due.length) return "";
    return `<button class="maintenance-notice" data-tab="maintenance"><ha-icon icon="mdi:tools"></ha-icon><span>${this._t("maintenance_due")} — ${due.map((r) => this._t(r)).join(" · ")}</span><ha-icon icon="${this._navIcon()}"></ha-icon></button>`;
  }
  _home() {
    const active = ["clean_progress", "dry_progress"].filter((r) => { const v = Number(this._state(r)?.state); return Number.isFinite(v) && v > 0; });
    const record = ["clean_today", "clean_week", "clean_sessions", "last_clean"].some((r) => this._roles[r]);
    return `<div class="actions">${this._button("start_clean", "mdi:water-sync")}${this._button("resume_clean", "mdi:play")}${this._button("stop_clean", "mdi:stop")}${this._button("start_dry", "mdi:hair-dryer")}${this._button("stop_dry", "mdi:stop")}</div>
      ${active.length ? `<div class="metrics">${active.map((r) => this._metric(r, r === "clean_progress" ? "mdi:water-sync" : "mdi:hair-dryer")).join("")}</div>` : ""}
      ${record ? `<button class="setting-group" data-group="record"><div><strong>${this._t("cleaning_record")}</strong><small>${escapeHTML(this._value("clean_today"))} · ${escapeHTML(this._value("last_clean"))}</small></div><ha-icon icon="${this._navIcon()}"></ha-icon></button>` : ""}`;
  }
  _panel() {
    const back = (title) => `<div class="subheading"><button data-back aria-label="${this._t("back")}"><ha-icon icon="${this._navIcon(true)}"></ha-icon></button><strong>${escapeHTML(title)}</strong></div>`;
    if (this._choice) {
      const options = this._state(this._choice)?.attributes.options || [];
      return `${back(this._t(this._choice))}
        <div class="choice-list">${options.map((option) => `<button data-option="${escapeHTML(option)}" aria-pressed="${option === this._draftOption}" ${this._ready(this._choice) ? "" : "disabled"}><span>${escapeHTML(this._opt(this._choice, option))}</span><ha-icon icon="${option === this._draftOption ? "mdi:check-circle" : "mdi:circle-outline"}"></ha-icon></button>`).join("")}</div>
        <button class="save-choice" data-save-option ${this._ready(this._choice) && options.includes(this._draftOption) ? "" : "disabled"}>${this._t("save")}</button>`;
    }
    const controls = (roles) => roles.map((role) => this._control(role)).join("");
    const metrics = (items) => { const body = items.map(([role, icon]) => this._metric(role, icon)).join(""); return body ? `<div class="metrics">${body}</div>` : ""; };
    const group = (key, roles, subtitle) => roles.some((r) => this._roles[r]) ? `<button class="setting-group" data-group="${key}"><div><strong>${this._t(key)}</strong><small>${escapeHTML(subtitle)}</small></div><ha-icon icon="${this._navIcon()}"></ha-icon></button>` : "";
    const sub = {
      customize: ["mode", "suction", "water", "hot_water"],
      wash_dry_mode: ["wash_mode", "dry_mode"],
      advanced: ["repeat", "schedule_time", "moisture"],
      voice_settings: ["language", "volume"],
    };
    if (this._settings === "record") {
      const dirt = this._state("clean_today");
      const split = dirt && !BAD_STATES.has(dirt.state) ? ["light", "moderate", "heavy"].map((lvl) => `${this._t("dirt_" + lvl)} ${dirt.attributes[lvl + "_dirt_percent"] ?? 0}%`).join(" · ") : "";
      return `${back(this._t("cleaning_record"))}${metrics([["clean_today", "mdi:timer-outline"], ["clean_week", "mdi:calendar-week"], ["clean_sessions", "mdi:counter"], ["last_clean", "mdi:history"], ["clean_count", "mdi:counter"]])}${split ? `<h3>${this._t("dirt_level")}</h3><p class="muted">${escapeHTML(split)}</p>` : ""}`;
    }
    if (sub[this._settings]) {
      const body = controls(sub[this._settings]);
      return `${back(this._t(this._settings))}${body || `<p class="muted">${this._t("empty")}</p>`}${this._settings === "advanced" ? `<p class="muted">${this._t("schedule_note")}</p>` : ""}`;
    }
    if (this._tab === "mop") {
      const custom = this._state("custom")?.state === "on";
      return `${controls(["custom"])}${group("customize", sub.customize, custom ? this._value("mode") : "")}${controls(["temperature"])}` || `<p class="muted">${this._t("empty")}</p>`;
    }
    if (this._tab === "washdry") {
      return `${controls(["auto_dry", "smart_dry"])}${group("wash_dry_mode", sub.wash_dry_mode, ["wash_mode", "dry_mode"].filter((r) => this._roles[r]).map((r) => this._value(r)).join(" · "))}${controls(["auto_wash", "protection", ...(this._profile === "H14" ? ["timed_dry"] : [])])}${group("advanced", sub.advanced, this._value("repeat"))}`;
    }
    if (this._tab === "devset") {
      return `${group("voice_settings", sub.voice_settings, this._value("language"))}${controls(["traction", "arm", "arm_smart", "arm_hot", "arm_suction", "arm_custom"])}${metrics([["firmware", "mdi:chip"]])}`;
    }
    const parts = `${this._consumable("filter", "reset_filter")}${this._consumable("brush", "reset_brush")}`;
    return `<h3>${this._t("tanks")}</h3><div class="mgrid">${this._tank("clean")}${this._tank("dirty")}</div>${parts ? `<h3>${this._t("parts")}</h3><div class="mlist">${parts}</div>` : ""}<h3>${this._t("alerts")}</h3>${this._alertList()}`;
  }
  _render() {
    if (!this._config || !this._hass) return;
    const view = this._viewKey();
    // Keep the scroller DOM alive throughout touch/momentum scrolling.
    if (this._scrolling && view === this._renderedView) { this._renderDeferred = true; return; }
    // Don't replace a select/range/time input while the user is interacting.
    const focused = this.shadowRoot.activeElement;
    if (focused && ["INPUT", "SELECT"].includes(focused.tagName)) return;
    this._advanced = this.shadowRoot.querySelector("details")?.open ?? this._advanced;
    const ready = Object.keys(this._roles).length > 0;
    const title = this._config.title || this._device?.name_by_user || this._device?.name || "Dreame H15 Pro Heat";
    const photo = this._photo();
    const image = photo ? `<img class="device-photo" src="${escapeHTML(photo)}" alt="${escapeHTML(title)}">` : DEVICE_ART;
    const progress = this._progressValue();
    const ring = progress === undefined ? "" : `<svg class="progress-ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45" pathLength="100"></circle><circle class="progress-value" cx="50" cy="50" r="45" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${100 - progress}"></circle></svg>`;
    const progressLabel = progress === undefined ? "" : `<div class="progress-label" role="progressbar" aria-label="${escapeHTML(this._t(this._activityTone() === "cleaning" ? "clean_progress" : "dry_progress"))}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}">${progress}%</div>`;
    const logo = this._config.logo === "none" ? "" : this._config.logo || DREAME_BADGE_LOGO;
    const badge = `<div class="device-badge"><div class="hero">${ring}${image}</div>${progressLabel}</div>`;
    const confirm = this._confirm ? `<div class="confirmation" role="alertdialog" aria-label="${this._t(this._confirm)}"><p>${this._t("reset_confirm")}</p><div class="actions"><button data-cancel>${this._t("cancel")}</button><button data-confirm class="danger">${this._t("confirm")}</button></div></div>` : "";
    const html = `<style>${DREAME_STYLES}</style><ha-card dir="${this._direction}" data-device-state="${this._activityTone()}" data-battery="${this._batteryTone()}" data-dark-mode="${Boolean(this._hass?.themes?.darkMode)}">
      <header class="${logo ? "with-logo" : ""}">${logo ? `<div class="badge"><img src="${escapeHTML(logo)}" alt="Dreame"></div>` : ""}<div class="heading">${logo ? "" : `<div class="dreame-brand logo-failed" dir="ltr"><span class="dreame-brand-fallback">DREAME · WET &amp; DRY</span></div>`}<h2>${escapeHTML(title)}</h2><div class="activity">${this._roles.work ? `<span class="lnk" data-more="${escapeHTML(this._roles.work)}" role="button" tabindex="0">${escapeHTML(this._value("work"))}</span>` : escapeHTML(this._value("work"))}</div>${this._roles.vacuum ? `<button class="native-link" data-native>${this._t("native")}</button>` : ""}</div>${logo ? "" : badge}</header>
      ${logo ? `<div class="top"><div class="device-pic">${image}${progressLabel}</div><div class="summary">${this._metric("battery", "mdi:battery")}${this._metric("online", "mdi:wifi")}</div></div>` : `<div class="summary">${this._metric("battery", "mdi:battery")}${this._metric("online", "mdi:wifi")}</div>`}
      ${this._faultNotice()}
      ${this._maintenanceNotice()}
      ${ready ? this._home() : ""}
      <nav role="tablist" aria-label="Dreame">${["mop", "washdry", "devset", "maintenance"].map((tab) => `<button role="tab" id="tab-${tab}" aria-controls="device-panel" aria-selected="${this._tab === tab}" data-tab="${tab}">${this._t(tab === "maintenance" ? "maintenance" : "tab_" + tab)}</button>`).join("")}</nav>
      ${this._registryError ? `<p class="notice">${escapeHTML(this._registryError)} <button data-retry>${this._t("retry")}</button></p>` : ""}
      ${!ready ? `<p class="notice">${this._t(this._resolving ? "loading" : "setup")} ${!this._resolving ? `<button data-retry>${this._t("retry")}</button>` : ""}</p>` : ""}
      ${ready && !this._online() ? `<p class="notice">${this._t("offline")}</p>` : ""}
      ${this._message ? `<p class="notice" role="status">${escapeHTML(this._message)}</p>` : ""}
      ${confirm}<div id="device-panel" role="tabpanel" aria-labelledby="tab-${this._tab}" class="panel">${ready ? this._panel() : ""}</div>
      </ha-card>`;
    // Unrelated HA updates must not recreate controls or reset scrolling.
    if (html === this._renderedHTML) return;
    const previousPanel = this.shadowRoot.querySelector("#device-panel");
    if (previousPanel && this._renderedView) this._scrollPositions.set(this._renderedView, previousPanel.scrollTop);
    paintShadow(this.shadowRoot, html);
    this._renderedHTML = html;
    this._renderedView = view;
    const panel = this.shadowRoot.querySelector("#device-panel");
    if (panel) panel.scrollTop = this._scrollPositions.get(view) || 0;
    // The photo element is kept between updates: listen to it once.
    const hero = this.shadowRoot.querySelector(".hero img");
    if (hero && !hero.__fallbackBound) {
      hero.__fallbackBound = true;
      hero.addEventListener("error", (event) => { event.target.parentNode.innerHTML = DEVICE_ART; }, { once: true });
    }
  }
  _click(event) {
    const more = event.target.closest("[data-more]");
    if (more && !event.target.closest("button")) {
      this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: more.dataset.more }, bubbles: true, composed: true }));
      return;
    }
    const target = event.target.closest("button");
    if (!target || target.disabled) return;
    if (target.dataset.tab) {
      this._tab = target.dataset.tab;
      this._confirm = undefined;
      this._settings = undefined;
      this._choice = undefined;
      this._render();
      this.shadowRoot.querySelector(`[data-tab="${this._tab}"]`)?.focus({ preventScroll: true });
    } else if (target.hasAttribute("data-native") && this._roles.vacuum) {
      this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: this._roles.vacuum }, bubbles: true, composed: true }));
    } else if (target.dataset.group) {
      this._settings = target.dataset.group;
      this._message = "";
      this._render();
    } else if (target.dataset.setting && this._ready(target.dataset.setting)) {
      this._choice = target.dataset.setting;
      this._draftOption = this._state(this._choice)?.state;
      this._render();
    } else if (target.hasAttribute("data-option")) {
      if (!this._choice || !this._state(this._choice)?.attributes.options?.includes(target.dataset.option)) return;
      this._draftOption = target.dataset.option;
      this._render();
    } else if (target.hasAttribute("data-save-option")) {
      if (!this._choice) return;
      this._act(this._choice, this._draftOption);
    } else if (target.hasAttribute("data-back")) {
      if (this._choice) this._choice = undefined;
      else this._settings = undefined;
      this._render();
    } else if (target.hasAttribute("data-retry")) this._discover(true);
    else if (target.hasAttribute("data-cancel")) { this._confirm = undefined; this._render(); }
    else if (target.hasAttribute("data-confirm")) {
      const role = this._confirm;
      this._confirm = undefined;
      this._act(role, undefined, true);
    } else if (target.dataset.command) {
      const role = target.dataset.command;
      if (!this._ready(role)) return;
      if (role.startsWith("reset_")) { this._confirm = role; this._render(); }
      else this._act(role);
    }
  }
  _change(event) {
    const target = event.target;
    const role = target.dataset.role;
    if (!role) return;
    let value = target.type === "checkbox" ? target.checked : target.value;
    if (role === "schedule_time") {
      if (!/^\d{2}:\d{2}$/.test(value)) return;
      const [hours, minutes] = value.split(":").map(Number);
      if (hours > 23 || minutes > 59) return;
      value = hours * 3600 + minutes * 60;
    }
    if (role === "volume" && this._profile === "H15") value = [0, 30, 60][Number(value)] ?? value;
    target.blur();
    this._act(role, value);
  }
  async _act(role, value, confirmed = false) {
    if (!this._ready(role) || (role.startsWith("reset_") && !confirmed)) return;
    const generation = this._generation;
    try {
      const [domain, service, data] = serviceFor(role, this._state(role), value, this._roleMap);
      this._pending = true;
      this._message = "";
      this._render();
      await this._hass.callService(domain, service, { entity_id: this._roles[role], ...data });
      if (generation === this._generation) {
        this._message = this._t("waiting");
        if (this._choice === role) this._choice = undefined;
      }
    } catch (err) {
      if (generation === this._generation) this._message = `${this._t("error")}: ${err.message || err}`;
    } finally {
      if (generation === this._generation) {
        this._pending = false;
        this._render();
      }
    }
  }
}

const DREAME_STYLES = `
  :host{display:block;font-family:var(--paper-font-body1_-_font-family,system-ui);color:var(--primary-text-color)}
  ha-card{display:block; overflow:hidden; border:1px solid var(--divider-color); box-sizing:border-box}
  .dreame-brand{display:flex;justify-content:flex-start;align-items:center;direction:ltr;text-align:left;min-height:20px;max-height:22px}.dreame-brand img{display:block;width:120px;height:18px;max-width:100%;object-fit:contain;background:transparent;padding:0;border-radius:0;box-sizing:border-box}.dreame-brand-fallback{display:none;font-size:14px;font-weight:700;letter-spacing:.06em;line-height:20px;white-space:nowrap}/* Transparent official SVG wordmark; gentle light outline retains readability in dark HA themes without a white rectangle. */ha-card[data-dark-mode=true] .dreame-brand img{filter:invert(1) hue-rotate(180deg)}.dreame-brand.logo-failed img{display:none}.dreame-brand.logo-failed .dreame-brand-fallback{display:inline}
  .summary,.metrics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:20px}.metric{display:grid;grid-template-columns:24px 1fr;gap:6px 10px;align-items:center;padding:12px;border-radius:16px;background:var(--secondary-background-color);min-width:0}.metric ha-icon{grid-row:span 2;color:var(--primary-color)}.metric span{font-size:11px;color:var(--secondary-text-color)}.metric strong{font-size:15px;overflow-wrap:anywhere}.hero svg{height:100%;max-width:100%}.hero img{height:100%;max-width:100%;object-fit:contain}
  nav{display:flex; background:var(--secondary-background-color)}nav button{flex:1; min-width:0; border:0; background:transparent}
  button,input,select{font:inherit;color:inherit}option{background-color:var(--primary-background-color,#fff);color:var(--primary-text-color,#111)}button{cursor:pointer;border:1px solid var(--divider-color);border-radius:12px;background:var(--secondary-background-color);min-height:44px;padding:10px 14px}button:disabled,input:disabled,select:disabled{opacity:.45;cursor:not-allowed}.action{display:flex; align-items:center; justify-content:center; gap:7px; flex:1 1 120px}.action ha-icon{--mdc-icon-size:20px;color:var(--primary-color)}.row>span:first-child{flex:1;min-width:0}.input{flex:0 1 58%;min-width:0}.input select{width:100%;text-overflow:ellipsis}.input:has(input[type=checkbox]){flex:none;display:flex;align-items:center;gap:8px}input[type=range]{width:100%;accent-color:var(--primary-color);min-height:32px;margin:0}.levels{display:flex; justify-content:space-between; color:var(--secondary-text-color)}.levels .selected{color:var(--primary-color);font-weight:700}.notice,.confirmation{font-size:13px;line-height:1.6;padding:12px;border-radius:12px;background:var(--secondary-background-color)}.notice button{font-size:12px}.alert{display:flex;align-items:center;gap:8px;font-size:13px;padding:10px 12px;margin-bottom:8px;background:color-mix(in srgb,var(--error-color) 12%,transparent);color:var(--error-color);border-radius:12px}.alert ha-icon,.danger{color:var(--error-color)}.consumable{border:1px solid var(--divider-color)}.consumable .row{border:0}.consumable small{display:block;margin:4px 0 12px}.consumable .action{width:100%}
  /* Compact native-card presentation; HA theme owns the colors and surface. */
  ha-card{padding:16px;border-radius:var(--ha-card-border-radius,18px)}
  header{display:flex;direction:ltr;align-items:center;justify-content:space-between;gap:12px;text-align:start;min-height:82px}
  .heading{flex:1;min-width:0;direction:ltr;text-align:left}.eyebrow{font-size:9px;letter-spacing:.14em}h2{font-size:19px;margin:6px 0;overflow-wrap:anywhere}.hero svg,.hero img{width:100%;height:100%;object-fit:contain}
  .summary{display:flex;flex-wrap:wrap;gap:16px;margin:8px 0 14px}.summary .metric{display:flex;gap:6px;padding:0;background:transparent;border-radius:0}.summary .metric span{font-size:11px}.summary .metric strong{font-size:12px;font-weight:500}.summary ha-icon{--mdc-icon-size:16px}
  nav{border-radius:10px;padding:3px;gap:2px}nav button{font-size:11px;border-radius:8px;padding:8px 4px;min-height:40px}nav button[aria-selected=true]{background:var(--pick-bg);color:var(--pick-fg);box-shadow:var(--pick-ring);font-weight:600}
  .panel{padding-top:12px}.actions{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px}.action{flex-basis:105px;font-size:11px;min-height:44px;padding:8px;border-radius:10px}.row{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--divider-color);padding:8px 0;gap:10px;font-size:12px}.input{flex-basis:54%}select,input[type=time]{border:1px solid var(--divider-color);background:var(--secondary-background-color);min-height:44px;box-sizing:border-box;max-width:100%;padding:7px;font-size:12px;border-radius:8px}.levels{font-size:10px}
  details{margin-top:6px}summary{cursor:pointer;min-height:44px;line-height:44px;font-size:12px}h3{font-size:14px;margin:16px 0 8px}.metrics{margin-top:0;gap:8px}.metrics .metric strong{font-size:13px}
  /* Pop-up tiles: same proportions as the rest of the card; one line each, the text shrinks a little before it is cut. */
  .metrics .metric{padding:8px 10px;border-radius:12px;grid-template-columns:18px minmax(0,1fr);gap:2px 8px}.metrics .metric ha-icon{--mdc-icon-size:18px}
  .metrics .metric span,.metrics .metric strong{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;overflow-wrap:normal}
  /* Tabs: one line each; a long name shrinks a little instead of wrapping or being cut. */
  nav button{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .consumable{padding:4px 10px 10px;border-radius:12px;margin-bottom:10px}.notice,.confirmation,.alert{font-size:12px;padding:10px}.muted,small{color:var(--secondary-text-color);line-height:1.6;font-size:11px}footer{text-align:center;color:var(--secondary-text-color);line-height:1.6;margin-top:10px;font-size:9px}
  @media(max-width:380px){ha-card{padding:12px}.row{gap:8px}.input{flex-basis:54%}.hero{height:72px;flex-basis:54px}.metric strong{font-size:12px}}
  .panel{max-height:340px;overflow-y:auto;overscroll-behavior:auto;scrollbar-width:thin;-webkit-overflow-scrolling:touch;overflow-anchor:none}
  /* Mobile uses Home Assistant's page scrolling: never trap or clip the bottom
     settings rows and footer behind a 340px nested scroll region on iPhone. */
  @media(max-width:600px){.panel{max-height:none;overflow:visible;overscroll-behavior:auto}}
  /* Optional fixed card height (config: height): the card keeps one size on every tab and the panel scrolls. */
  :host([fixed-height]) ha-card{height:var(--dreame-card-height);display:flex;flex-direction:column}:host([fixed-height]) ha-card>*{flex-shrink:0}:host([fixed-height]) .panel{flex:1 1 0;min-height:0;max-height:none;overflow-y:auto;overscroll-behavior:auto}
  /* Rows and the Back button keep rounded corners, so the hover glow is round too, never a square. */
  .setting-group{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;background:transparent;text-align:start;border:0;font-size:12px;border-bottom:0;box-shadow:inset 0 -1px var(--divider-color);border-radius:10px;padding:10px 8px}
  /* Room around the scrolling list, so a glow at its edge isn't cut off. */
  .panel{padding-inline:6px;margin-inline:-6px;padding-bottom:6px}
  .setting-group strong{font-weight:500}.setting-group small{display:block;font-size:10px;margin-top:4px;color:var(--secondary-text-color)}.setting-group ha-icon{--mdc-icon-size:18px;color:var(--secondary-text-color)}
  .setting-value{display:flex;align-items:center;justify-content:space-between;gap:6px;width:100%;font-size:11px;padding:7px;text-align:start;overflow-wrap:anywhere}.setting-value ha-icon{--mdc-icon-size:16px;flex-shrink:0}
  .subheading{display:flex;align-items:center;gap:10px;font-size:13px;margin-bottom:8px}.subheading button{width:34px;height:34px;min-height:34px;border-radius:50%;display:grid;place-items:center;flex:none;padding:8px;border:0;background:transparent}.subheading ha-icon{--mdc-icon-size:20px}
  .choice-list{display:grid;gap:8px}.choice-list button{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:12px;text-align:start;padding:12px}.choice-list button[aria-pressed=true]{border-color:transparent;background:var(--pick-bg);color:var(--pick-fg);box-shadow:var(--pick-ring);font-weight:600}.choice-list ha-icon{--mdc-icon-size:20px}
  .save-choice{width:100%;margin-top:12px;font-size:12px}
  .action small{display:block;font-size:9px;line-height:1.4;margin-top:3px}
  /* Semantic state colors follow HA themes; no fixed app gold/green accents. */
  ha-card{--dreame-activity-color:var(--secondary-text-color)}
  ha-card[data-device-state=cleaning]{--dreame-activity-color:var(--state-vacuum-cleaning-color,var(--state-active-color,var(--primary-color)))}
  ha-card[data-device-state=drying]{--dreame-activity-color:var(--state-fan-active-color,var(--state-active-color,var(--primary-color)))}
  ha-card[data-device-state=charging]{--dreame-activity-color:var(--state-binary_sensor-battery_charging-on-color,var(--state-active-color,var(--primary-color)))}
  ha-card[data-device-state=paused]{--dreame-activity-color:var(--state-vacuum-paused-color,var(--warning-color,var(--primary-color)))}
  ha-card[data-device-state=alert]{--dreame-activity-color:var(--state-binary_sensor-problem-on-color,var(--error-color))}
  .activity{font-size:14px;min-height:18px;color:var(--dreame-activity-color)}.metric ha-icon,.action ha-icon{color:var(--secondary-text-color)}
  .action[data-active=true] ha-icon{color:var(--dreame-activity-color)}
  .metric-clean_progress ha-icon,.metric-dry_progress ha-icon{color:var(--dreame-activity-color)}
  ha-card[data-device-state=charging] .metric-charging ha-icon{color:var(--dreame-activity-color)}
  ha-card[data-battery=low] .metric-battery ha-icon{color:var(--state-sensor-battery-low-color,var(--warning-color,var(--error-color)))}
  ha-card[data-device-state=offline] .metric-online{color:var(--disabled-text-color,var(--secondary-text-color));opacity:.65}
  .consumable progress{width:100%;height:8px;accent-color:var(--success-color,var(--primary-color))}
  /* Inherit the theme surface exactly; transparency/blur are theme decisions. */
  ha-card{position:relative;background:var(--ha-card-background,var(--card-background-color));box-shadow:var(--ha-card-box-shadow,none);border-color:var(--ha-card-border-color,var(--divider-color));backdrop-filter:var(--ha-card-backdrop-filter,var(--card-backdrop-filter,none));-webkit-backdrop-filter:var(--ha-card-backdrop-filter,var(--card-backdrop-filter,none))}
  ha-card{--dreame-badge-size:100px}
  .device-badge{flex:0 0 calc(var(--dreame-badge-size) + 4px);text-align:center}.hero{display:flex;justify-content:center;flex:0 0 62px;position:relative;width:var(--dreame-badge-size);height:var(--dreame-badge-size);margin:auto;border-radius:50%;background:var(--secondary-background-color)}
  .hero>svg:not(.progress-ring),.hero>img{position:absolute;inset:5px;width:calc(var(--dreame-badge-size) - 10px);height:calc(var(--dreame-badge-size) - 10px);object-fit:contain}
  .hero .progress-ring{position:absolute;inset:0;width:var(--dreame-badge-size);height:var(--dreame-badge-size);overflow:visible;transform:rotate(-90deg)}
  .progress-ring circle{fill:none;stroke:var(--divider-color);stroke-width:3}.progress-ring .progress-value{stroke:var(--dreame-activity-color);stroke-linecap:round}
  .progress-label{font-size:10px;color:var(--dreame-activity-color);margin-top:3px}
  .summary .metric-online{padding:4px 8px;border-radius:14px;background:var(--secondary-background-color)}
  @media(max-width:380px){ha-card{--dreame-badge-size:92px}}
  /* The badge is always a circle. Leftover dashboard overrides (for example a card_mod ".hero{height:300px !important}" from the old large-image layout) used to stretch it whenever card-mod re-applied after a re-render or scroll. Size it with --dreame-badge-size instead. */
  ha-card .device-badge>.hero{width:var(--dreame-badge-size)!important;height:var(--dreame-badge-size)!important;min-width:0!important;min-height:0!important;max-width:none!important;max-height:none!important;aspect-ratio:1/1;flex:none!important;margin:auto!important;padding:0!important;border-radius:50%!important}
  ha-card .device-badge>.hero>img,ha-card .device-badge>.hero>svg:not(.progress-ring){position:absolute!important;inset:5px!important;width:calc(var(--dreame-badge-size) - 10px)!important;height:calc(var(--dreame-badge-size) - 10px)!important;max-width:none!important;max-height:none!important;object-fit:contain!important}
  ha-card .device-badge>.hero>.progress-ring{inset:0!important;width:var(--dreame-badge-size)!important;height:var(--dreame-badge-size)!important}
  .tank{border:1px solid var(--divider-color);border-radius:12px;padding:8px 12px;margin-bottom:10px}.tank .row{justify-content:flex-start;padding:4px 0;border:0;gap:8px}.tank ha-icon{--mdc-icon-size:20px;color:var(--secondary-text-color)}.tank-status{font-size:13px;margin:6px 0}.tank small{display:block;font-size:10px}.tank{position:relative}.tank.tank[data-alert=true]{background-image:linear-gradient(color-mix(in srgb,var(--error-color) 16%,transparent),color-mix(in srgb,var(--error-color) 16%,transparent))}.tank[data-alert=true] .tank-status{color:var(--error-color)}
  /* Maintenance: tanks side by side, then one line per part, then alerts; every tile opens its sensor. */
  .mgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.mlist{display:grid;gap:8px}
  .mtile{display:flex;align-items:center;gap:10px;min-width:0;padding:8px 10px;border:1px solid var(--divider-color);border-radius:12px;background:var(--secondary-background-color);margin:0}
  .mtile[data-more]{cursor:pointer}.mtile ha-icon{flex:none;--mdc-icon-size:20px;color:var(--primary-color)}
  .mtile .txt{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}.mtile .top{display:flex;justify-content:space-between;gap:8px;min-width:0;margin:0}
  .mtile .k{min-width:0;font-size:11px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .mtile .v{min-width:0;font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .part .top .k{font-size:13px;font-weight:600;color:var(--primary-text-color)}.part .top .v{font-size:12px;font-weight:500;color:var(--secondary-text-color)}
  .part .bar{display:block;height:5px;border-radius:3px;background:var(--divider-color);margin:4px 0 2px;overflow:hidden}.part .bar i{display:block;height:100%;border-radius:3px;background:var(--success-color,var(--primary-color))}
  .part small{display:block;font-size:10px;line-height:1.4;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .part .action{flex:none;min-height:30px;padding:4px 10px;font-size:11px;border-radius:999px}.part .action ha-icon{--mdc-icon-size:16px}
  .mtile{position:relative}.mtile[data-alert=true] .v{color:var(--error-color)}.mtile.mtile[data-alert=true]{background-image:linear-gradient(color-mix(in srgb,var(--error-color) 16%,transparent),color-mix(in srgb,var(--error-color) 16%,transparent))}
  .part[data-maintenance=required]{border-color:var(--warning-color,var(--error-color))}.part[data-maintenance=required] ha-icon,.part[data-maintenance=required] small{color:var(--warning-color,var(--error-color))}.part[data-maintenance=required] .bar i{background:var(--warning-color,var(--error-color))}
  .alert[data-more]{cursor:pointer}
  /* The status under the name, battery, connection and every reading open their sensor. */
  .metric[data-more],.lnk{cursor:pointer}.lnk{border-radius:6px;padding:0 2px;transition:background .15s}.lnk:hover{background:color-mix(in srgb,var(--primary-color) 16%,transparent)}
  /* On/off settings are switches like on the other cards, not check marks. */
  input[type=checkbox]{-webkit-appearance:none;appearance:none;position:relative;flex:none;width:34px;height:20px;min-height:0;margin:0;border-radius:999px;background:var(--secondary-background-color);outline:1px solid var(--divider-color);cursor:pointer;transition:background .2s,outline-color .2s,box-shadow .2s}
  input[type=checkbox]::after{content:"";position:absolute;top:3px;inset-inline-start:3px;width:14px;height:14px;border-radius:50%;background:var(--secondary-text-color);transition:inset-inline-start .2s,background .2s}
  input[type=checkbox]:checked{background:var(--primary-color);outline-color:var(--primary-color)}
  input[type=checkbox]:checked::after{inset-inline-start:17px;background:var(--text-primary-color,#fff)}
  input[type=checkbox]:not(:disabled):hover{box-shadow:0 6px 18px rgba(0,0,0,.35),0 0 0 1px color-mix(in srgb,var(--primary-color) 45%,transparent)}
  .fault-notice{display:flex;align-items:center;gap:8px;width:100%;font-size:12px;text-align:start;border-color:var(--error-color);margin:10px 0;color:var(--error-color)}.fault-notice span{flex:1}.fault-notice small{display:block;font-size:10px}.fault-notice ha-icon{--mdc-icon-size:20px}.native-link{padding:0;border:0;background:transparent;min-height:28px;font-size:10px;color:var(--primary-color)}
  .consumable[data-maintenance=required]{border-color:var(--warning-color,var(--error-color))}.consumable[data-maintenance=required] .maintenance-status{color:var(--warning-color,var(--error-color));font-weight:600}.consumable[data-maintenance=required] progress{accent-color:var(--warning-color,var(--error-color))}
  .maintenance-notice{display:flex;gap:8px;align-items:center;width:100%;font-size:12px;text-align:start;margin:10px 0;border-color:var(--warning-color,var(--error-color));color:var(--warning-color,var(--error-color))}.maintenance-notice span{flex:1}.maintenance-notice ha-icon{--mdc-icon-size:20px}
  .metric-online[data-connection=online],.metric-online[data-connection=online] ha-icon{color:var(--success-color,var(--green-color,#43a047));opacity:1}
  .metric-online[data-connection=offline],.metric-online[data-connection=offline] ha-icon{color:var(--error-color,var(--red-color,#db4437));opacity:1}
  .metric-online[data-connection=unknown],.metric-online[data-connection=unknown] ha-icon{color:var(--disabled-text-color,var(--secondary-text-color))}
  /* Optional logo (config: logo): the same header as the JBL card, a 40px logo tile, the model in one line and the activity under it. */
  header.with-logo{gap:12px;min-height:0;margin-top:-2px}header.with-logo .badge{flex:none;width:40px;height:40px;border-radius:var(--card-badge-radius, 10px);overflow:hidden}header.with-logo .badge img{display:block;width:100%;height:100%;object-fit:cover}
  header.with-logo h2{font-size:var(--card-title-size, 1.1rem);font-weight:var(--card-title-weight, 500);margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}header.with-logo .activity{font-size:.85rem;min-height:0;margin-top:2px}header.with-logo .native-link{min-height:22px}
  /* Check boxes take the theme's switch colour (as HA's own toggles), not a fixed state colour. */
  input[type=checkbox]{accent-color:var(--switch-checked-color,var(--primary-color))}
  /* With a logo the device picture sits on the left under the header, the battery and connection beside it. */
  .top{display:flex;align-items:center;justify-content:space-between;gap:16px;margin:12px 0 16px}.device-pic{flex:none;margin-inline-start:32px;margin-top:-10px;display:flex;flex-direction:column;align-items:center;gap:4px}.device-pic>img,.device-pic>svg{display:block;height:120px;width:auto;max-width:96px;object-fit:contain;background:none;border-radius:0}.top .summary{flex:0 1 auto;min-width:0;flex-direction:column;align-items:flex-end;gap:10px;margin:0 0 0 auto}
`;
class DreameDeviceCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._groups = new Set();
    this.shadowRoot.addEventListener("change", (event) => this._change(event));
    this.shadowRoot.addEventListener("focusout", () => queueMicrotask(() => this._render()));
    this.shadowRoot.addEventListener("toggle", (event) => {
      const group = event.target.dataset.group;
      if (!group || this._groups.has(group) === event.target.open) return;
      if (event.target.open) this._groups.add(group); else this._groups.delete(group);
      this._render();
    }, true);
  }
  setConfig(config) { this._config = validateConfig(config); this._render(); }
  set hass(hass) {
    this._hass = hass;
    const scheme = hass?.themes?.darkMode ? "dark" : "light"; // lists open in HA's dark/light mode
    if (this.style && this.style.colorScheme !== scheme) this.style.colorScheme = scheme;
    this._loadRegistry();
    this._render();
  }
  /** The device list and the entity entries of the Dreame integration and of the chosen device (again when it changes). */
  _loadRegistry() {
    const hass = this._hass;
    const key = this._config?.device_id || "";
    if (!hass?.callWS || this._loadingRegistry === key || this._loadedFor === key) return;
    this._loadingRegistry = key;
    quickRegistry(hass, DREAME_DOMAIN, this._config || {})
      .then(([devices, entries]) => { this._devices = devices; this._entries = entries; this._loadedFor = key; this._loadingRegistry = undefined; this._render(); })
      .catch(() => { this._loadingRegistry = undefined; });
  }
  _t(key) { return TEXT[this._config?.language || (this._hass?.language?.startsWith("he") ? "he" : "en")][key] || key; }
  _change(event) {
    const { role, field } = event.target.dataset;
    const value = event.target.value;
    const config = { ...this._config, entities: { ...this._config.entities } };
    if (role) {
      if (value) config.entities[role] = value;
      else delete config.entities[role];
    } else if (field) {
      if (field === "model" && value !== config.model) {
        delete config.device_id; delete config.entity; config.entities = {};
      }
      if (["device_id", "entity"].includes(field) && value !== (config[field] || "")) {
        // Never retain manual entity overrides when the active device changes.
        config.entities = {};
        if (field === "device_id") delete config.entity;
        else delete config.device_id;
      }
      if (field === "height") {
        if (Number(value) > 0) config.height = Math.round(Number(value));
        else delete config.height;
      } else if (value) config[field] = value;
      else delete config[field];
    } else return;
    this._config = validateConfig(config);
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this._config }, bubbles: true, composed: true }));
    this._loadRegistry();
    this._render();
  }
  _picker(role) {
    const selected = this._config.entities?.[role] || "";
    const domain = profileRoles(this._config.model === "auto" ? deviceProfile((this._devices || []).find((d) => d.id === this._config.device_id), this._entries) : this._config.model)[role]?.[0];
    if (!domain) return "";
    // Manual read-only helpers can come from elsewhere. Controls must be
    // bound to the selected Dreame, so exclude other appliances from pickers.
    const restrict = this._config.device_id && ["button", "select", "switch", "number"].includes(domain);
    const dreame = (this._entries || []).some((e) => e.device_id === this._config.device_id && e.platform === DREAME_DOMAIN);
    const matching = restrict ? new Set((this._entries || []).filter((e) => e.device_id === this._config.device_id &&
      (!dreame || e.platform === DREAME_DOMAIN) && !e.disabled_by && !e.hidden_by).map((e) => e.entity_id)) : null;
    const entries = Object.entries(this._hass?.states || {}).filter(([id]) => id.startsWith(`${domain}.`) &&
      (!matching || matching.has(id)));
    if (selected && (!matching || matching.has(selected)) && !entries.some(([id]) => id === selected)) {
      entries.unshift([selected, { attributes: {} }]);
    }
    const options = entries.sort(([a], [b]) => a.localeCompare(b)).map(([id, state]) => `<option value="${escapeHTML(id)}" ${id === selected ? "selected" : ""}>${escapeHTML(state.attributes?.friendly_name ? `${state.attributes.friendly_name} — ${id}` : id)}</option>`).join("");
    return `<label>${escapeHTML(this._t(role))}<select data-role="${role}"><option value="" ${!selected ? "selected" : ""}>${this._t("automatic")}</option>${options}</select></label>`;
  }
  _render() {
    if (!this._config) return;
    // Do not replace a native picker while it is open on mobile.
    if (["INPUT", "SELECT"].includes(this.shadowRoot.activeElement?.tagName)) return;
    const lang = this._config.language || "";
    const profile = this._config.model || "H15";
    const dreame = (this._devices || []).filter((d) => profile === "auto" ? deviceProfile(d, this._entries) : deviceProfile(d, this._entries) === profile);
    // Devices of other integrations that have a vacuum entity; their entities are then chosen below.
    const vacuums = new Set(Object.values(this._hass?.entities || {}).filter((e) => e.device_id && e.entity_id.startsWith("vacuum.")).map((e) => e.device_id));
    const others = profile === "auto" ? [] : (this._devices || []).filter((d) => vacuums.has(d.id) && !dreame.includes(d) && !isDreameDevice(d, this._entries || []));
    const devices = [...dreame, ...others];
    const profilePicker = `<label>${this._t("device_type")}<select data-field="model">${["H15", "H14", "auto"].map((p) => `<option value="${p}" ${p === profile ? "selected" : ""}>${p === "auto" ? this._t("automatic") : p}</option>`).join("")}</select></label><label>${this._t("device")}<select data-field="device_id"><option value="">${this._t("automatic")}</option>${devices.map((d) => `<option value="${escapeHTML(d.id)}" ${d.id === this._config.device_id ? "selected" : ""}>${escapeHTML(d.name_by_user || d.name || d.model)}</option>`).join("")}</select></label><small>${this._t("profile_note")}</small>`;
    const groups = {
      status: ["vacuum", "battery", "work", "online", "charging", "clean_progress", "dry_progress", "clean_count", "runtime", "clean_today", "clean_week", "clean_sessions", "last_clean", "firmware"],
      tanks: ["clean_empty", "clean_empty_error", "dirty_full", "dirty_missing", "dirty_cleaning", "dirty_blocked", "warnings", "errors"],
      maintenance: ["filter", "brush", "filter_worn", "brush_worn", "reset_filter", "reset_brush"],
      operation: Object.keys(ROLES).filter((r) => !["vacuum", "battery", "work", "online", "charging", "clean_progress", "dry_progress", "clean_count", "runtime", "clean_today", "clean_week", "clean_sessions", "last_clean", "firmware", "clean_empty", "clean_empty_error", "dirty_full", "dirty_missing", "dirty_cleaning", "dirty_blocked", "warnings", "errors", "filter", "brush", "filter_worn", "brush_worn", "reset_filter", "reset_brush"].includes(r)),
    };
    const html = `<style>:host{display:block;color:var(--primary-text-color);font:inherit}label{display:grid;gap:6px;font-size:13px;margin:12px 0}input,select{font:inherit;color:inherit;background:var(--secondary-background-color);border:1px solid var(--divider-color);border-radius:8px;padding:10px;box-sizing:border-box;width:100%;min-height:44px}small{display:block;color:var(--secondary-text-color);line-height:1.5}details{border-top:1px solid var(--divider-color);margin-top:14px}summary{padding:14px 0;cursor:pointer}h3{font-size:15px}option{background-color:var(--primary-background-color,#fff);color:var(--primary-text-color,#111)}</style>
      <div dir="${(lang || this._hass?.language || "en").startsWith("he") ? "rtl" : "ltr"}">
      <label>${this._t("editor_title")}<input data-field="title" value="${escapeHTML(this._config.title || "")}"></label>
      <label>${this._t("editor_language")}<select data-field="language"><option value="" ${!lang ? "selected" : ""}>${this._t("automatic")}</option><option value="he" ${lang === "he" ? "selected" : ""}>עברית</option><option value="en" ${lang === "en" ? "selected" : ""}>English</option></select></label>
      <label>${this._t("editor_height")}<input type="number" min="0" step="10" inputmode="numeric" data-field="height" value="${escapeHTML(String(this._config.height || ""))}"></label>
      <label>${this._t("editor_logo")}<input data-field="logo" placeholder="/local/dreame-logo.webp" value="${escapeHTML(this._config.logo || "")}"></label>
      <h3>${this._t("editor_entities")}</h3><small>${this._t("editor_note")}</small>
      ${profilePicker}${Object.entries(groups).map(([group, roles]) => `<details data-group="${group}" ${this._groups.has(group) ? "open" : ""}><summary>${this._t(group)}</summary>${this._groups.has(group) ? roles.map((r) => this._picker(r)).join("") : ""}</details>`).join("")}</div>`;
    if (html === this._html) return;
    this.shadowRoot.innerHTML = html;
    this._html = html;
  }
}
if (!customElements.get("dreame-device-card-editor")) customElements.define("dreame-device-card-editor", DreameDeviceCardEditor);
if (!customElements.get("dreame-device-card")) customElements.define("dreame-device-card", DreameDeviceCard);
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === "dreame-device-card")) window.customCards.push({
  type: "dreame-device-card", name: "Dreame device", description: "Operation, device status and maintenance. Work-in-progress H15 mapping.",
});
/* ---- Shared look (hover glow, labels that fit) ---- */
(() => {
  const TAG = 'dreame-device-card';
  // Hover: anything you can tap gets a soft shadow and a ring in the card's own accent; tabs too.
  const CSS = `
    /* The shared design rules of these cards (one template for all of them):
       hover: --card-hover (a glow in the card's colour, a ring and a light fill); keyboard focus: the same ring;
       selected (a chosen tab, mode, option or day): --pick-bg / --pick-fg / --pick-ring, a light tint and ring in the card's colour;
       header: the logo 40px with --card-badge-radius corners, the title --card-title-size / --card-title-weight, the line under it --card-sub-size. */
    /* The logo in the header opens the device's page in Settings. */
    :is(.head, header) .badge { cursor: pointer; transition: box-shadow .2s ease; }
    /* The header logo and the device picture stay tappable but do not light up under the mouse. */
    /* An icon keeps its place while it loads, so the text beside it never gets narrower afterwards. */
    ha-icon:not([hidden]) { min-width: var(--mdc-icon-size, 24px); min-height: var(--mdc-icon-size, 24px); }
    :host { --card-glow: 0 4px 14px color-mix(in srgb, var(--primary-color) 30%, transparent), 0 0 0 1px color-mix(in srgb, var(--primary-color) 45%, transparent); --card-hover: var(--card-glow), inset 0 0 0 999px color-mix(in srgb, var(--primary-text-color) 6%, transparent); --pick-bg: color-mix(in srgb, var(--primary-color) 20%, transparent); --pick-fg: color-mix(in srgb, var(--primary-color) 65%, var(--primary-text-color)); --pick-ring: inset 0 0 0 1px color-mix(in srgb, var(--primary-color) 45%, transparent); --card-title-size: 1.1rem; --card-title-weight: 500; --card-sub-size: .85rem; --card-badge-radius: 10px; }
    :where(button, [role="button"], [role="tab"], select, a[href]) { -webkit-tap-highlight-color: transparent; transition: box-shadow .2s ease, background-color .2s ease, border-color .2s ease; }
    :where(button, [role="button"], [role="tab"], select, a[href]):not(:disabled):not([disabled]):not(:where(.badge, .pic)):hover { box-shadow: var(--card-hover); }
    /* Keyboard focus: the same ring on every card. */
    :where(button, [role="button"], [role="tab"], select, input, summary, a[href]):focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
  `;
  let sheet;
  const style = () => {
    if (!sheet && typeof CSSStyleSheet === 'function' && 'replaceSync' in CSSStyleSheet.prototype) {
      sheet = new CSSStyleSheet();
      sheet.replaceSync(CSS);
    }
    return sheet;
  };
  // Labels that would be cut with "…" shrink instead (down to 75%). Labels of the same kind in the same place
  // (every title in a tile, every value in a wide row, every tab name) share one size, so they never differ,
  // and that size only goes down while the card keeps its width, so changing values don't make it jump.
  const STATE = /^(off|on|link|active|armed|running|ok|warn|danger|more|end|hidden)$/;
  const kind = (el) => {
    const own = [...el.classList].filter((c) => !STATE.test(c)).sort().join('.');
    const box = el.parentElement?.closest('[class]');
    const where = box ? [...box.classList].filter((c) => !STATE.test(c)).sort().join('.') : '';
    // Labels share a size within one section (tab) of a card, not across sections.
    return `${el.closest('[data-section]')?.dataset.section ?? ''}|${el.localName}.${own}<${box?.localName ?? ''}.${where}`;
  };
  // Whether an element is a label that can be cut with "…" is looked up once per element.
  const LABEL = new WeakMap();
  const isLabel = (el) => {
    let v = LABEL.get(el);
    if (v === undefined) { v = getComputedStyle(el).textOverflow === 'ellipsis'; LABEL.set(el, v); }
    return v;
  };
  // s: { sizes, bases, outliers } per card. Only groups that are new or have a label cut are measured again,
  // so a redraw that changes a few values costs one layout, not a few per group.
  const fit = (root, s) => {
    const groups = new Map();
    for (const el of root.querySelectorAll('*')) {
      if (el.style.fontSize && el.dataset.fit === undefined) continue;
      if (!isLabel(el) || !el.clientWidth) continue; // the cached style check first: only labels are measured
      const key = kind(el);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(el);
    }
    // 1) Writes only: a new label in a group that already has its size takes it straight away.
    for (const [key, els] of groups) {
      const size = s.sizes.get(key), base = s.bases.get(key);
      if (size === undefined || base === undefined) continue;
      for (const el of els) if (el.dataset.fit === undefined) { el.style.fontSize = size < base ? `${size}px` : ''; el.dataset.fit = ''; }
    }
    // 2) Reads only: which groups are new, or have a label that is cut now (other than one too long at any size).
    const todo = [...groups].filter(([key, els]) => !s.sizes.has(key)
      || els.some((el) => el.scrollWidth > el.clientWidth && !s.outliers.get(key)?.has(el.textContent)));
    // 3) Only those are fitted again.
    for (const [key, els] of todo) {
      els.forEach((el) => { el.style.fontSize = ''; });
      const base = parseFloat(getComputedStyle(els[0]).fontSize);
      let size = Math.min(s.sizes.get(key) ?? base, base);
      const set = () => els.forEach((el) => { el.style.fontSize = size < base ? `${size}px` : ''; el.dataset.fit = ''; });
      // A label too long to fit even at the smallest size is cut with "…" instead, and doesn't make the others smaller.
      const keep = size;
      size = base * 0.75; set();
      const fitting = els.filter((el) => el.scrollWidth <= el.clientWidth);
      s.outliers.set(key, new Set(els.filter((el) => !fitting.includes(el)).map((el) => el.textContent)));
      size = keep; set();
      while (fitting.some((el) => el.scrollWidth > el.clientWidth) && size > base * 0.75) { size -= 0.5; set(); }
      s.sizes.set(key, size); s.bases.set(key, base);
    }
  };
  // A link to this card (…?card=<tag>, and &entity=<id> when the page has more than one) scrolls to it and
  // makes it glow once; the dashboard's pop-ups use it to jump to a device's own page.
  const focus = (card) => {
    const q = new URLSearchParams(location.search);
    if (q.get('card') !== TAG) return;
    const want = q.get('entity');
    if (want && card._config?.entity !== want) return;
    setTimeout(() => {
      if (!card.isConnected) return;
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      // Cards above it can still be loading and grow, which pushes this one away: keep it in the middle while the
      // page settles (about 3 seconds), and stop as soon as the user scrolls, taps or types.
      let held = true;
      const release = () => { held = false; };
      for (const ev of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(ev, release, { once: true, passive: true });
      for (const t of [700, 1300, 2000, 3000]) setTimeout(() => {
        if (!held || !card.isConnected) return;
        const r = card.getBoundingClientRect();
        if (Math.abs(r.top + r.height / 2 - innerHeight / 2) > 80) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, t);
      const ring = 'color-mix(in srgb, var(--primary-color) 70%, transparent)';
      card.animate([{ boxShadow: '0 0 0 0 transparent' }, { boxShadow: `0 0 0 3px ${ring}`, offset: 0.25 }, { boxShadow: `0 0 0 3px ${ring}`, offset: 0.7 }, { boxShadow: '0 0 0 0 transparent' }], { duration: 2200, easing: 'ease-out' });
      q.delete('card'); q.delete('entity');
      history.replaceState(history.state, '', `${location.pathname}${q.toString() ? `?${q}` : ''}${location.hash}`);
    }, 450);
  };
  // Tapping the logo in the header opens the device's page in Settings (its integration, entities and logs).
  const deviceOf = (card) => {
    const direct = card._dev?.id ?? card._device?.id;
    if (direct) return direct;
    const entities = (card._hass ?? card.hass)?.entities ?? {};
    const ids = [];
    const take = (v) => { if (typeof v === 'string' && /^[a-z_]+\.[a-z0-9_]+$/.test(v) && !ids.includes(v)) ids.push(v); };
    for (const src of [card._entity, card._config?.entity, card._config, card._c, card._roles, card._map, card._entities]) {
      if (src && typeof src === 'object') Object.values(src).forEach(take); else take(src);
    }
    return ids.map((id) => entities[id]?.device_id).find(Boolean);
  };
  const openDevice = (card, ev) => {
    const badge = ev.composedPath().find((el) => el instanceof Element && el.classList.contains('badge') && el.closest('.head, header'));
    // A card can name its own page (the Raspberry Pi card opens the hardware page); otherwise the device's page.
    const id = badge && !card._logoPath && deviceOf(card);
    const path = badge && (card._logoPath ?? (id ? `/config/devices/device/${id}` : undefined));
    if (!path) return;
    ev.stopPropagation();
    history.pushState(null, '', path);
    window.dispatchEvent(new CustomEvent('location-changed', { detail: { replace: false } }));
  };
  const setup = (card) => {
    const root = card.shadowRoot;
    if (!root || card.__shared) return !!card.__shared;
    card.__shared = true;
    const s = style();
    if (s && !root.adoptedStyleSheets.includes(s)) root.adoptedStyleSheets = [...root.adoptedStyleSheets, s];
    // New text is fitted before the browser draws it, so a label never shows big and then shrinks.
    // A new card width (the dashboard laying itself out while it loads, a turned phone) starts the sizes over
    // straight away, also before the browser draws, and so does the font finishing loading.
    const sizes = { sizes: new Map(), bases: new Map(), outliers: new Map() };
    const later = () => { sizes.sizes.clear(); sizes.bases.clear(); sizes.outliers.clear(); fit(root, sizes); };
    // The second look, a frame later, catches an icon or font that finished loading; it only measures what changed.
    let next = 0;
    card.__sharedObs = [new MutationObserver(() => { fit(root, sizes); cancelAnimationFrame(next); next = requestAnimationFrame(() => fit(root, sizes)); }), new ResizeObserver(later)];
    card.__sharedObs[0].observe(root, { childList: true, subtree: true, characterData: true });
    card.__sharedObs[1].observe(card);
    later();
    document.fonts?.ready?.then(() => { if (card.isConnected) later(); });
    card.__focus = () => focus(card);
    window.addEventListener('location-changed', card.__focus);
    focus(card);
    if (!root.__deviceLink) { root.__deviceLink = true; root.addEventListener('click', (ev) => openDevice(card, ev)); }
    return true;
  };
  const patch = (C) => {
    if (!C || C.prototype.__sharedLook) return;
    C.prototype.__sharedLook = true;
    const connected = C.prototype.connectedCallback;
    const disconnected = C.prototype.disconnectedCallback;
    C.prototype.connectedCallback = function (...args) {
      const result = connected?.apply(this, args);
      if (!setup(this)) requestAnimationFrame(() => setup(this));
      return result;
    };
    C.prototype.disconnectedCallback = function (...args) {
      this.__sharedObs?.forEach((o) => o.disconnect());
      if (this.__focus) window.removeEventListener('location-changed', this.__focus);
      this.__shared = false;
      return disconnected?.apply(this, args);
    };
    // A card whose shadow root is made after it's attached (on the first hass) is picked up here.
    const hassDesc = Object.getOwnPropertyDescriptor(C.prototype, 'hass');
    if (hassDesc?.set) {
      Object.defineProperty(C.prototype, 'hass', {
        ...hassDesc,
        set(value) { hassDesc.set.call(this, value); if (!this.__shared && this.isConnected) setup(this); },
      });
    }
  };
  if (customElements.get(TAG)) patch(customElements.get(TAG));
  else customElements.whenDefined(TAG).then(() => patch(customElements.get(TAG)));
})();
/* ---- end shared look ---- */
