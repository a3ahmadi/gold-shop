const paths = {
 zoom:'<circle cx="10" cy="10" r="7"/><path d="M7 10h6m-3-3v6m5 5 6 6"/>',
 home:'<path d="M3 10 12 3l9 7v11h-7v-7h-4v7H3z"/>',
 filter:'<path d="M3 6h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="6" r="2"/><circle cx="15" cy="17" r="2"/>',
 search:'<circle cx="10.6" cy="10.6" r="7.5"/><path d="m16.1 16.1 5 5"/>',
 close:'<path d="m5 5 14 14M19 5 5 19"/>',
 menu:'<path d="M3 5h18M3 12h18M3 19h18"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 bag:'<path d="M4.6 7.5h14.8l1.2 12a2 2 0 0 1-2 2H5.4a2 2 0 0 1-2-2zM8.5 9V6a3.5 3.5 0 0 1 7 0v3"/>',
 user:'<circle cx="12" cy="7.5" r="4.3"/><path d="M3.8 21c0-4.1 3.4-6.3 8.2-6.3s8.2 2.2 8.2 6.3"/>',
 heart:'<path d="M20.5 5.2c-2.4-2.5-6.3-2-8.5.8-2.2-2.8-6.1-3.3-8.5-.8C.7 8.2 2 12.1 4.1 14.4L12 21l7.9-6.6C22 12.1 23.3 8.2 20.5 5.2Z"/>',
 headset:'<path d="M3 14v-3a9 9 0 1 1 18 0v5c0 3-2 5-6 5h-3"/><rect x="2" y="10" width="5" height="8" rx="2"/><rect x="17" y="10" width="5" height="8" rx="2"/>',
 left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',down:'<path d="m6 9 6 6 6-6"/>',
 arrow:'<path d="M21 12H3m7-7-7 7 7 7"/>',up:'<path d="M12 21V3m-7 7 7-7 7 7"/>',
 clock:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>',
 instagram:'<rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="17.5" cy="6.5" r=".6"/>',
 percent:'<path d="M9.3 3.5a3.5 3.5 0 0 1 5.4 0 3 3 0 0 0 2.4 1 3.5 3.5 0 0 1 3.2 4.2 3 3 0 0 0 .7 2.4 3.5 3.5 0 0 1-1 5.3 3 3 0 0 0-1.6 2 3.5 3.5 0 0 1-4.8 2.2 3 3 0 0 0-3.2 0 3.5 3.5 0 0 1-4.8-2.2 3 3 0 0 0-1.6-2 3.5 3.5 0 0 1-1-5.3 3 3 0 0 0 .7-2.4 3.5 3.5 0 0 1 3.2-4.2 3 3 0 0 0 2.4-1zM9 15l6-6"/><circle cx="9" cy="9" r=".55"/><circle cx="15" cy="15" r=".55"/>',
 gem:'<path d="M2 9l5-6h10l5 6-10 12zM2 9h20M12 3 8 9l4 12 4-12z"/>',
 plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 star:'<path stroke="none" fill="currentColor" d="M12 0C13.3 9.2 14.8 10.7 24 12c-9.2 1.3-10.7 2.8-12 12C10.7 14.8 9.2 13.3 0 12 9.2 10.7 10.7 9.2 12 0"/>'
};
function icon(name,size=20) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
}
