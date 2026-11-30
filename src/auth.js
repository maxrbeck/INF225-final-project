// The sign-in token lives in localStorage, so you stay signed in after a reload.
// Every fetch that needs a login sends it in the Authorization header.

export function saveToken(token) {
  localStorage.setItem("token", token);
}

export function forgetToken() {
  localStorage.removeItem("token");
}

export function hasToken() {
  return localStorage.getItem("token") !== null;
}

// Headers for a fetch: the token, plus Content-Type when there's a JSON body.
export function authHeaders() {
  return {
    "Content-Type": "application/json",
    Authorization: "Bearer " + localStorage.getItem("token"),
  };
}
