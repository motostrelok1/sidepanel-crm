export default defineBackground(() => {
  // Открываем боковую панель по клику на иконку расширения
  chrome.sidePanel
    .setPanelBehavior({ openPanelOnActionClick: true })
    .catch((err) => console.error('sidePanel:', err));
});
