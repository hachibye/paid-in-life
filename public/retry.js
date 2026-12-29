// While an update is going live, files from two versions can meet and the page may not start. Load it again, three times at most.
addEventListener("load", () => {
  try {
    const tries = Number(sessionStorage.getItem("time-receipt-tries")) || 0;
    if (document.documentElement.dataset.ready) sessionStorage.removeItem("time-receipt-tries");
    else if (tries < 3) {
      sessionStorage.setItem("time-receipt-tries", String(tries + 1));
      setTimeout(() => location.reload(), 1500 * (tries + 1));
    }
  } catch { /* Without storage there is no safe way to count, so do nothing. */ }
});
