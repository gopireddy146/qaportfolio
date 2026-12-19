/* ============================================================
   Photos and videos shown to every visitor in the Media section.

   1. Put the file in the media/ folder of the repository
      (GitHub's limit is 100 MB per file; keep videos under it).
   2. Add a line below, then commit. No rebuild needed.

   Fields
     type    'image' or 'video'
     title   shown under the card and in the viewer
     src     path to the full-quality file (this is what Download gives)
     thumb   optional smaller picture for the grid (for videos: a poster frame)
     width, height, duration (seconds), size (bytes): optional, shown in the viewer
   ============================================================ */
window.SITE_MEDIA = [
  { type: 'image', title: 'Sample profile picture', src: 'img/sample-portrait.svg', width: 698, height: 554, size: 891 },
];
