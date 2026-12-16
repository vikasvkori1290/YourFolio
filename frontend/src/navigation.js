export const path = location.pathname.slice(1),
  query = new URLSearchParams(location.search);
export const navigate = (url) => location.assign(url);
