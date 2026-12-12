// Apply theme before first paint.
(function(){
  try {
    const theme=localStorage.getItem('paperflow_theme') ||
      (matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
    document.documentElement.setAttribute('data-theme',theme);
    document.documentElement.setAttribute('data-bs-theme',theme);
  } catch(error) {}
})();
