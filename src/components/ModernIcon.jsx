import React from "react";

// Local, dependency-free outline icons. Decorative only; parent controls have labels.
const paths={
 repair:<><path d="M14.7 6.3a5 5 0 0 0 6-6l-3 3-2.7-.7-.7-2.6-3 3a5 5 0 0 0 1.1 6L3 18.5a2 2 0 0 0 2.8 2.8l9.4-9.4" transform="translate(0 2) scale(.93)"/><path d="m4 3 3 3m-4-1 2-2m11 12 5 5"/></>,
 report:<><rect x="5" y="5" width="14" height="16" rx="2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="m8 12 1 1 2-2m2 1h3m-8 5h8"/></>,
 history:<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/></>,
 pm:<><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m-13 5 3 3 5-5"/></>,
 spare:<><path d="M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10M7.5 5l9 4"/></>,
 bell:<><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></>,
 logout:<><path d="M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5M9 12h12m-5-5 5 5-5 5"/></>,
 filter:<><path d="M4 7h16M4 12h16M4 17h16"/><circle cx="8" cy="7" r="2" fill="white"/><circle cx="16" cy="12" r="2" fill="white"/><circle cx="10" cy="17" r="2" fill="white"/></>,
 search:<><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
 chevron:<path d="m9 6 6 6-6 6"/>, check:<path d="m5 12 4 4L19 6"/>,
 refresh:<><path d="M20 11a8 8 0 0 0-14-5L3 9m0-5v5h5M4 13a8 8 0 0 0 14 5l3-3m0 5v-5h-5"/></>,
 calendar:<><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></>,
 machine:<><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9h6v6H7zm10 0h1m-1 4h1M6 19v2m12-2v2"/></>,
 conveyor:<><path d="M6 8h12a4 4 0 1 1 0 8H6a4 4 0 1 1 0-8Z"/><circle cx="6" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="18" cy="12" r="1.5"/><path d="M6 16v4m12-4v4"/></>,
 crusher:<><path d="M3 9h18l-6 7v4H9v-4zM7 5l1-2 2 2-1 2zm7-2 2 1v3l-3-1z"/></>,
 liner:<><path d="m6 4 15 1-3 15-15-1z"/><circle cx="8" cy="8" r=".6"/><circle cx="16" cy="9" r=".6"/><circle cx="7" cy="15" r=".6"/><circle cx="15" cy="16" r=".6"/></>,
 crane:<><path d="M4 21V3h15M4 7h15m-3-4v10a2 2 0 1 0 4 0M2 21h5"/></>,
 pump:<><circle cx="11" cy="12" r="6"/><path d="M11 6V3h8v4M5 12H2v5h5m4-5 3-2m-4 8v3h7"/></>,
 injection:<><rect x="2" y="6" width="8" height="12" rx="1"/><rect x="14" y="9" width="8" height="6" rx="1"/><path d="M10 12h4M6 6V3m-4 18h20"/></>,
};
export function ModernIcon({name="machine",size=24}){return <svg className="mvr-outline-icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{paths[name]||paths.machine}</svg>}
export function groupIcon(group=""){
 const s=String(group).toLowerCase();
 if(/conveyor|belt|สายพาน/.test(s))return "conveyor";
 if(/crusher|บด/.test(s))return "crusher";
 if(/liner/.test(s))return "liner";
 if(/crane|hoist/.test(s))return "crane";
 if(/pump|vacuum/.test(s))return "pump";
 if(/injection|\b\d+t\b/.test(s))return "injection";
 return "machine";
}
