/*
 * Vamsam — family tree app.
 *
 * Recovered from the live site (vamsam-family-tree.netlify.app) in Dec 2026.
 * Module-level names were restored by hand; short names inside functions
 * (e, t, n, r, i ...) are left over from the original minified build.
 *
 * Data model (Supabase):
 *   table   family_trees  { id, title, body: { me, people[] }, owner_id, editors[], viewers[], revision }
 *   bucket  vamsam-portraits   path: <treeId>/<userId>_<uuid>.jpg
 * Kinship terms and tree-editing helpers live in public/model.js (plain script, loaded before this module).
 */
import { createClient } from '@supabase/supabase-js';
import { tr, translatePage, setLanguage, lang, dateLocale } from './i18n.js';

translatePage();

// ---- Element references ----
var noticeEl = document.getElementById(`notice`);
var logoLeaves = document.getElementById(`leaves`),
  treeViewBtn = document.getElementById(`graph`),
  listViewBtn = document.getElementById(`members`),
  addMemberBtn = document.getElementById(`add`);
var titleEl = document.getElementById(`titleText`),
  statsEl = document.getElementById(`stats`);
var treeSelect = document.getElementById(`trees`),
  newTreeBtn = document.getElementById(`newTree`),
  searchInput = document.getElementById(`query`),
  backToMeBtn = document.getElementById(`homeBtn`),
  stageEl = document.getElementById(`stage`),
  treeCanvas = document.getElementById(`tree`),
  listEl = document.getElementById(`list`),
  zoomBar = document.getElementById(`bar`),
  zoomOutBtn = document.getElementById(`minus`),
  zoomPercent = document.getElementById(`percent`),
  zoomInBtn = document.getElementById(`plus`),
  fitBtn = document.getElementById(`fit`),
  memberDialog = document.getElementById(`modal`),
  memberForm = document.getElementById(`edit`),
  dialogHeading = document.getElementById(`heading`),
  relationTrail = document.getElementById(`trail`),
  treeNameLabel = document.getElementById(`treeLabel`),
  treeNameInput = document.getElementById(`treeName`),
  relativeOfLabel = document.getElementById(`baseLabel`),
  relativeOfSelect = document.getElementById(`baseId`),
  kindLabel = document.getElementById(`kindLabel`),
  kindSelect = document.getElementById(`kind`),
  otherLinkLabel = document.getElementById(`otherLabel`),
  otherLinkText = document.getElementById(`otherText`),
  otherLinkSelect = document.getElementById(`other`),
  siblingShareLabel = document.getElementById(`shareLabel`),
  siblingShareCheckbox = document.getElementById(`shared`),
  coParentOptions = document.getElementById(`also`);
var photoPreview = document.getElementById(`preview`),
  photoInput = document.getElementById(`file`),
  clearPhotoBtn = document.getElementById(`clearPic`),
  nameInput = document.getElementById(`personName`),
  sexSelect = document.getElementById(`sex`),
  birthInput = document.getElementById(`birth`),
  houseInput = document.getElementById(`houseName`),
  villageInput = document.getElementById(`village`);
var deleteMemberBtn = document.getElementById(`deleteMember`),
  viewFromHereBtn = document.getElementById(`focusBtn`),
  addRelativeBtn = document.getElementById(`relative`),
  cancelBtn = document.getElementById(`cancel`),
  saveBtn = document.getElementById(`saveBtn`);
logoLeaves.innerHTML = Array.from(
  { length: 11 },
  (e, t) =>
    `<ellipse rx="2.8" ry="5.5" transform="translate(0 1) rotate(` +
    (-110 + t * 22) +
    `) translate(0 ` +
    (t % 2 ? -14 : -18) +
    `)"/>`,
).join(``);
// ---- Built-in avatar illustrations (0-8) ----
function avatarSvg(e) {
  let t = [1, 3, 5, 6].includes(e),
    n = [`#eee7da`, `#67605c`, `#999289`, `#393336`][e] || `#292329`,
    r = [`#fff4da`, `#a53f36`, `#e5f1ed`, `#216f66`, `#457791`, `#bc4271`, `#e17c2d`, `#367964`, `#526695`][
      e
    ],
    i = [`#b97549`, `#cf8555`, `#c58257`, `#e09965`, `#b86d42`, `#dc905d`, `#d98b58`, `#c17a4e`, `#dc915d`][
      e
    ];
  return `<svg viewBox="0 0 80 80" style="background:${[`#efd7aa`, `#f7dcc0`, `#c5ddd6`, `#f5d69c`, `#c5d9dc`, `#fadabc`, `#f4d7d0`, `#ecd5a0`, `#d3dbe9`][e]}">
${t ? `<ellipse cx="40" cy="40" rx="24" ry="31" fill="` + n + `"/>` : ``}
<path fill="${r}" d="M6 83Q9 58 40 58T74 83"/><path fill="${i}" d="M32 51H48V63L40 71L32 63Z"/>
${t ? `<path d="M22 62L53 82H66L29 59Z" fill="#f2be57"/><path d="M30 63Q42 78 52 62" stroke="gold" fill="none"/>` : `<path fill="#fff" opacity=".65" d="M31 58L40 71L29 68M49 58L40 71L51 68"/>`}
<g fill="${i}"><circle cx="20" cy="39" r="5"/><circle cx="60" cy="39" r="5"/><rect x="20" y="12" width="40" height="48" rx="20"/></g>
<path fill="${n}" d="${t ? `M18 37Q12 8 40 8T62 37Q46 30 40 18Q36 28 18 37` : e === 0 ? `M19 37Q11 9 40 10T61 37L54 21Q37 15 26 22Z` : e === 8 ? `M19 37Q9 21 23 15L17 10L36 11L32 4Q69 5 61 37L53 21L45 27L46 21L26 29Z` : `M19 38Q9 14 26 12Q40 0 58 12Q67 16 61 37L54 20Q44 28 24 26Z`}"/>
<path d="M26 32q5 -3 10 0M44 32q5 -3 10 0" stroke="${n}" stroke-width="2" fill="none"/><circle cx="31" cy="38" r="2"/><circle cx="49" cy="38" r="2"/><path d="M35 49Q40 54 45 49" stroke="#863d2b" stroke-width="1.7" fill="none"/>
${t ? `<circle cx="40" cy="30" r="2.3" fill="#ae2427"/><g fill="#ffda63"><circle cx="20" cy="45" r="3"/><circle cx="60" cy="45" r="3"/></g>` : e < 5 ? `<path fill="` + n + `" d="M28 50Q34 41 40 45Q46 41 52 50L40 47Z"/>` : ``}
${[0, 3, 7].includes(e) ? `<g fill="none" stroke="#403731" stroke-width="1.6"><circle cx="31" cy="38" r="7"/><circle cx="49" cy="38" r="7"/><path d="M38 37H42"/></g>` : ``}</svg>`;
}
// ---- App state and Supabase client ----
var byId = (e) => document.getElementById(e),
  viewportEl = document.getElementById(`viewport`),
  currentTree,
  focusId,
  family,
  dialogMode,
  dialogPerson,
  photoValue,
  zoom = innerWidth < 720 ? 0.79 : Math.min(1, (innerWidth - 24) / 1040),
  canvasWidth,
  canvasHeight,
  cardSlots = [],
  listMode = !1,
  photoJob = 0,
  { url: supabaseUrl, key: supabaseKey } = window.VAMSAM_CONFIG;
if (!supabaseUrl || !supabaseKey.startsWith(`sb_publishable_`))
  throw (
    (noticeEl.textContent = tr(`Cloud setup is pending. Your browser trees are unchanged.`)),
    Error(`Missing Supabase public configuration`)
  );
var supabase = createClient(supabaseUrl, supabaseKey),
  portraits = supabase.storage.from(`vamsam-portraits`),
  portraitPathRe = /^[0-9a-f-]{36}\/[0-9a-f-]{36}_[0-9a-f-]{36}\.jpg$/;
function isTreePortraitPath(e, t) {
  return portraitPathRe.test(t) && t.startsWith(e.id + `/`);
}
async function showPhoto(e, t) {
  if (t.startsWith(`data:image/jpeg;base64,`)) e.src = t;
  else if (isTreePortraitPath(currentTree, t))
    try {
      let n = await unwrap(portraits.download(t));
      if (!e.isConnected) return;
      let r = URL.createObjectURL(n);
      ((e.onload = e.onerror = () => URL.revokeObjectURL(r)), (e.src = r));
    } catch {
      e.alt = tr(`Photo unavailable`);
    }
}
var treesTable = () => supabase.from(`family_trees`),
  userId,
  treeRow,
  loadingTree = !1,
  unwrap = async (e) => {
    let { data: t, error: n } = await e;
    if (n) throw Error(n.message || tr(`Request failed. Please sign in again.`));
    return t;
  },
  showError = (e) => {
    byId(`notice`).textContent = e.message || tr(`Please try again.`);
  },
  shareBtn = byId(`team`),
  accountEl = byId(`account`),
  loginForm = byId(`loginForm`);
// ---- Sign in / create account ----
// Supabase's raw error text, reworded for relatives who are not technical.
function friendlyAuthError(message, creating) {
  if (/invalid login credentials/i.test(message))
    return tr(
      `That email and password don’t match an account. Check them, or choose Create account if you are new.`,
    );
  if (/already registered/i.test(message))
    return tr(`An account with this email already exists. Choose Sign in instead.`);
  if (/not confirmed/i.test(message))
    return tr(`This account’s email has not been confirmed yet. Ask the tree owner for help.`);
  if (/rate limit|security purposes|too many/i.test(message))
    return tr(`Too many attempts. Wait a minute and try again.`);
  if (/failed to fetch|network/i.test(message))
    return tr(`No connection. Check your internet and try again.`);
  return (
    message ||
    (creating
      ? tr(`Could not create the account. Please try again.`)
      : tr(`Could not sign in. Please try again.`))
  );
}
loginForm.onsubmit = async (event) => {
  event.preventDefault();
  const message = byId(`loginMsg`);
  const buttons = loginForm.querySelectorAll(`button`);
  // Enter key or older browsers give no submitter: treat that as Sign in.
  const creating = event.submitter?.id === `register`;
  const credentials = { email: byId(`mail`).value.trim(), password: byId(`pw`).value };
  message.textContent = tr(`Please wait…`);
  for (const button of buttons) button.disabled = true; // no double submits
  try {
    const result = await unwrap(
      creating
        ? supabase.auth.signUp({
            ...credentials,
            options: { emailRedirectTo: location.origin + location.pathname },
          })
        : supabase.auth.signInWithPassword(credentials),
    );
    byId(`pw`).value = ``;
    if (creating && !result?.session) {
      // With email confirmation on, Supabase hides whether an address is taken:
      // an existing account comes back as a user with no identities and no email is sent.
      message.textContent =
        result?.user?.identities?.length === 0
          ? tr(`An account with this email already exists. Choose Sign in instead.`)
          : tr(`Account created. Check your email for a confirmation link, then sign in.`);
      return;
    }
    location.reload();
  } catch (error) {
    message.textContent = friendlyAuthError(error.message, creating);
  } finally {
    for (const button of buttons) button.disabled = false;
  }
};
byId(`logout`).onclick = async () => {
  try {
    await unwrap(supabase.auth.signOut());
    location.reload();
  } catch (e) {
    showError(e);
  }
};
// ---- Loading, validating and saving trees ----
const EVENT_KINDS = [`marriage`, `education`, `work`, `moved`, `other`],
  ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
function validateTree(e) {
  if (!Array.isArray(e.people) || !e.people.length || e.people.length > 15e3)
    throw Error(`Invalid tree size`);
  let t = new Set(e.people.map((e) => e.id));
  if (t.size !== e.people.length || !t.has(e.me)) throw Error(`Missing primary person`);
  for (let n of e.people) {
    if (
      typeof n.id != `string` ||
      typeof n.name != `string` ||
      ![`F`, `M`].includes(n.sex) ||
      typeof n.pic != `string` ||
      (n.pic && !isTreePortraitPath(e, n.pic) && !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(n.pic)) ||
      !Number.isInteger(n.avatar) ||
      n.avatar < 0 ||
      n.avatar > 8
    )
      throw Error(`Invalid profile`);
    // optional text fields added after the first version: inti peru and native village
    for (let e of [`house`, `village`])
      if (n[e] != null && (typeof n[e] != `string` || n[e].length > 70)) throw Error(`Invalid profile`);
    // optional: date of passing, life events and stories
    if (n.death != null && !(typeof n.death == `string` && ISO_DATE.test(n.death)))
      throw Error(`Invalid profile`);
    if (
      n.events != null &&
      (!Array.isArray(n.events) ||
        n.events.length > 40 ||
        n.events.some(
          (event) =>
            !event ||
            !EVENT_KINDS.includes(event.kind) ||
            typeof event.date != `string` ||
            (event.date && !ISO_DATE.test(event.date)) ||
            typeof event.note != `string` ||
            event.note.length > 120,
        ))
    )
      throw Error(`Invalid life event`);
    if (
      n.stories != null &&
      (!Array.isArray(n.stories) ||
        n.stories.length > 30 ||
        n.stories.some(
          (story) =>
            !story ||
            typeof story.title != `string` ||
            story.title.length > 80 ||
            typeof story.text != `string` ||
            !story.text ||
            story.text.length > 4000 ||
            typeof story.at != `string` ||
            story.at.length > 30,
        ))
    )
      throw Error(`Invalid story`);
    for (let e of [`parents`, `sibs`, `partners`])
      if (!Array.isArray(n[e]) || n[e].some((e) => !t.has(e) || e === n.id))
        throw Error(`Invalid family link`);
  }
  if (model(e, e.me).level.size !== t.size) throw Error(`A family link is missing`);
}
function refreshToolbar() {
  ((addMemberBtn.disabled =
    listViewBtn.disabled =
    treeViewBtn.disabled =
    searchInput.disabled =
      !currentTree),
    (shareBtn.hidden = !treeRow || treeRow.owner_id !== userId),
    // with no tree open there is nothing to pick, search or go back to
    (treeSelect.hidden = !treeSelect.options.length),
    (searchInput.hidden = !currentTree),
    (byId(`moreMenu`).hidden = !currentTree),
    currentTree || (byId(`moments`).hidden = !0),
    currentTree || (backToMeBtn.hidden = !0),
    (viewportEl.hidden = zoomBar.hidden = !currentTree),
    (listEl.hidden = !0),
    currentTree ||
      ((statsEl.textContent = tr(`Create your first tree or refresh after someone shares one with you.`)),
      (titleEl.textContent = tr(`Your family trees`))));
}
async function loadSelectedTree() {
  if (!loadingTree && treeSelect.value) {
    ((loadingTree = !0), (treeSelect.disabled = !0), (newTreeBtn.disabled = !0));
    try {
      let e = await unwrap(treesTable().select(`*`).eq(`id`, treeSelect.value).single()),
        t = { ...e.body, id: e.id, name: e.title };
      (validateTree(t),
        (treeRow = e),
        (currentTree = t),
        (focusId = t.me),
        (localStorage.cloudTree = currentTree.id),
        (searchInput.value = ``),
        refreshToolbar(),
        setListMode(!1),
        renderTree(),
        (byId(`notice`).textContent = ``));
    } catch (e) {
      (currentTree && (treeSelect.value = currentTree.id), showError(e));
    } finally {
      ((loadingTree = !1), (treeSelect.disabled = !1), (newTreeBtn.disabled = !1));
    }
  }
}
treeSelect.onchange = loadSelectedTree;
async function updateTreeRow(e) {
  let { data: t, error: n } = await treesTable()
    .update({ ...e, revision: treeRow.revision + 1 })
    .eq(`id`, treeRow.id)
    .eq(`revision`, treeRow.revision)
    .select(`revision,owner_id,editors,viewers,id`);
  if (n) throw Error(n.message);
  if (!t?.length) throw Error(tr(`Access changed or another edit was saved. Refresh before trying again.`));
  treeRow = t[0];
}
async function saveTree(e) {
  validateTree(e);
  let t = currentTree?.id === e.id ? currentTree.people.map((e) => e.pic).filter(Boolean) : [],
    n = e.people.filter((t) => t.pic && !isTreePortraitPath(e, t.pic)),
    r;
  if (n.length && e.id !== treeRow?.id) {
    let t = { id: e.id, title: e.name, body: { me: e.me, people: e.people.map((e) => ({ ...e, pic: `` })) } };
    r = await unwrap(treesTable().insert(t).select(`id,revision,owner_id,editors,viewers`).single());
  }
  for (let t of n) {
    let n = await (await fetch(t.pic)).blob(),
      i = e.id + `/` + userId + `_` + crypto.randomUUID() + `.jpg`;
    try {
      await unwrap(portraits.upload(i, n, { contentType: `image/jpeg`, cacheControl: `0`, upsert: !1 }));
    } catch (e) {
      throw Error(
        r ? tr(`Tree copied without photos. Refresh and add photos again.`) + ` ` + e.message : e.message,
      );
    }
    t.pic = i;
  }
  let i = { title: e.name, body: { me: e.me, people: e.people } };
  if (new Blob([JSON.stringify(i.body)]).size > 375e4)
    throw Error(tr(`This tree is near its storage limit. Remove a photo or start a separate tree.`));
  r
    ? (treeRow = await unwrap(
        treesTable()
          .update({ ...i, revision: 2 })
          .eq(`id`, e.id)
          .eq(`revision`, 1)
          .select(`id,revision,owner_id,editors,viewers`)
          .single(),
      ))
    : e.id === treeRow?.id
      ? await updateTreeRow(i)
      : (treeRow = await unwrap(
          treesTable()
            .insert({ id: e.id, ...i })
            .select(`id,revision,owner_id,editors,viewers`)
            .single(),
        ));
  let a = new Set(e.people.map((e) => e.pic)),
    o = t.filter((t) => isTreePortraitPath(e, t) && !a.has(t));
  if (o.length)
    try {
      await unwrap(portraits.remove(o));
    } catch {
      noticeEl.textContent = tr(`Profile saved. Old photo cleanup needs a retry.`);
    }
  ((shareBtn.hidden = treeRow.owner_id !== userId),
    (addMemberBtn.disabled = listViewBtn.disabled = treeViewBtn.disabled = searchInput.disabled = !1));
}
((byId(`refresh`).onclick = () => location.reload()),
  // ---- Sharing buttons (the logic is in the Sharing section at the end) ----
  (shareBtn.onclick = () => openShareDialog()),
  (byId(`grant`).onclick = grantAccess),
  (byId(`closeAccess`).onclick = () => byId(`access`).close()),
  (byId(`copyID`).onclick = async () => {
    try {
      (await navigator.clipboard.writeText(userId),
        (byId(`notice`).textContent = tr(`Your account ID was copied.`)));
    } catch {
      byId(`myID`).select();
    }
  }),
  // ---- Import a family file ----
  (byId(`importLocal`).onclick = () => byId(`uploadFamily`).click()),
  (byId(`uploadFamily`).onchange = async (e) => {
    let t = e.target.files[0];
    if (t) {
      e.target.value = ``;
      try {
        if (t.size > 5e7) throw Error(tr(`The import limit is 50 MB.`));
        let e = parseFamilyFile(JSON.parse(await t.text()));
        if (
          !confirm(
            tr(
              `Create a new private copy of {0} including {1} profiles, dates and photos?`,
              e.name,
              e.people.length,
            ),
          )
        )
          return;
        ((accountEl.inert = !0),
          (noticeEl.textContent = tr(`Importing your family. Keep this page open.`)),
          await saveTree(e),
          (localStorage.cloudTree = e.id),
          location.reload());
      } catch (e) {
        ((accountEl.inert = !1), showError(e));
      }
    }
  }));
function parseFamilyFile(e) {
  if (
    e.format !== `vamsam-1` ||
    typeof e.name != `string` ||
    !e.name.trim() ||
    e.name.length > 65 ||
    !Array.isArray(e.people)
  )
    throw Error(tr(`Select a Vamsam family JSON file.`));
  let t = {
    id: crypto.randomUUID(),
    name: e.name,
    me: e.me,
    people: e.people.map(
      ({
        id: e,
        name: t,
        birth: n,
        sex: r,
        avatar: i,
        pic: a,
        parents: o,
        partners: s,
        sibs: c,
        house,
        village,
        death,
        events,
        stories,
      }) => ({
        id: e,
        name: t,
        birth: n,
        sex: r,
        avatar: i,
        pic: a,
        parents: o,
        partners: s,
        sibs: c,
        ...(house ? { house } : {}),
        ...(village ? { village } : {}),
        ...(death ? { death } : {}),
        ...(events ? { events } : {}),
        ...(stories ? { stories } : {}),
      }),
    ),
  };
  return (validateTree(t), t);
}
// ---- Startup: restore session, list trees ----
(async function () {
  let e = await unwrap(supabase.auth.getSession()),
    t = e?.session?.user || e?.user;
  if (!t) {
    showWelcome();
    return;
  }
  if (!(userId = t.id)) throw Error(tr(`Please sign in again.`));
  byId(`myID`).value = userId;
  byId(`who`).textContent = t.email || tr(`Your account`);
  byId(`monogram`).textContent = (t.email || `?`)[0].toUpperCase();
  accountEl.hidden = !1;
  refreshToolbar();
  let n = await unwrap(treesTable().select(`id,title`).order(`title`));
  for (let e of n) treeSelect.add(new Option(e.title, e.id));
  byId(`intro`).hidden = n.length > 0; // no tree yet: show the getting-started steps
  n.length &&
    (n.some((e) => e.id === localStorage.cloudTree) && (treeSelect.value = localStorage.cloudTree),
    await loadSelectedTree());
})().catch((e) => {
  (showError(e), userId || showWelcome());
});
// ---- Rendering: tree layout, cards, list view, zoom ----
function setListMode(e) {
  ((listMode = e),
    (viewportEl.hidden = zoomBar.hidden = e),
    (listEl.hidden = !e),
    treeViewBtn.classList.toggle(`on`, !e),
    listViewBtn.classList.toggle(`on`, e));
}
function personCard(e, t) {
  let n = document.createElement(`button`),
    [r, i] = family.relation(e.id);
  return (
    (n.className = `person` + (e.id === focusId ? ` me` : ``) + (e.death ? ` late` : ``)),
    (n.innerHTML =
      (e.pic ? `<img alt="">` : avatarSvg(e.avatar)) +
      `<span><b></b><em lang="te"></em><small></small></span>`),
    e.pic && showPhoto(n.firstChild, e.pic),
    [e.name, r, i].forEach((e, t) => (n.lastChild.children[t].textContent = e)),
    (n.title = e.name + ` · ` + r + ` · ` + i),
    (n.onclick = () => openMemberDialog(`edit`, e)),
    t && ((n.style.left = t.x - 108 + `px`), (n.style.top = t.y + `px`)),
    n
  );
}
function isReadOnly() {
  if (currentTree?.id === `sample`) return !0;
  return treeRow?.owner_id !== userId && !treeRow?.editors.includes(userId);
}
function renderTree() {
  byId(`intro`).hidden = !0;
  renderMoments();
  ((addMemberBtn.hidden = isReadOnly()),
    (byId(`downloadTree`).hidden = isReadOnly()),
    (family = model(currentTree, focusId)),
    (titleEl.textContent = currentTree.name),
    (backToMeBtn.hidden = focusId === currentTree.me));
  let e = new Map(),
    t = new Map(),
    n = [],
    r = [];
  for (let t of currentTree.people) {
    let n = family.level.get(t.id);
    (e.has(n) || e.set(n, []), e.get(n).push(t));
  }
  let i = [...e.keys()].sort((e, t) => e - t);
  ((canvasWidth = Math.max(520, ...i.map((t) => e.get(t).length * 260))),
    (canvasHeight = i.length * 181 - 61),
    (statsEl.textContent =
      (currentTree.people.length === 1
        ? tr(`{0} member`, currentTree.people.length)
        : tr(`{0} members`, currentTree.people.length)) +
      `　•　` +
      (i.length === 1 ? tr(`{0} generation`, i.length) : tr(`{0} generations`, i.length)) +
      `　•　` +
      tr(`Viewing from {0}`, family.nodes.get(focusId).name)),
    (fitBtn.textContent = currentTree.people.length > 400 ? tr(`Center`) : tr(`Fit`)),
    (cardSlots = []),
    i.forEach((n, r) => {
      let i = e.get(n),
        a = new Set(),
        o = [];
      function s(e) {
        return t.get(e.parents[0])?.x ?? 1 / 0;
      }
      i.sort((e, t) => s(e) - s(t));
      for (let e of i)
        if (!a.has(e.id)) {
          (o.push(e), a.add(e.id));
          for (let [t, r] of family.edges.get(e.id))
            r === `W` && !a.has(t) && family.level.get(t) === n && (o.push(family.nodes.get(t)), a.add(t));
        }
      o.forEach((e, n) => {
        let a = { p: e, x: canvasWidth / 2 + (n - (i.length - 1) / 2) * 260, y: 8 + r * 181 };
        (t.set(e.id, a), cardSlots.push(a));
      });
    }));
  function a(e, t = `#b79a65`, r = ``) {
    n.push(
      `<path fill="none" stroke="` + t + `" stroke-width="2" stroke-dasharray="` + r + `" d="` + e + `"/>`,
    );
  }
  for (let { x: e, y: n, p: i } of cardSlots) {
    for (let o of [...i.partners, ...i.sibs]) {
      let s = t.get(o),
        c = i.partners.includes(o),
        l = (e + s.x) / 2,
        u = n + 52;
      (Math.abs(e - s.x) > 260
        ? ((u = n - 6),
          a(`M` + e + ` ` + n + ` V` + u + ` H` + s.x + ` V` + s.y, c ? `#af6048` : `#548374`, `5 3`))
        : a(`M` + e + ` ` + u + ` H` + s.x, c ? `#af6048` : `#548374`, c ? `` : `5 3`),
        c &&
          r.push(
            `<circle cx="` +
              l +
              `" cy="` +
              u +
              `" r="13" fill="#f8f7ef" stroke="#c7ab75"/><text x="` +
              l +
              `" y="` +
              (u + 6) +
              `" text-anchor="middle" fill="#af6048" font-size="18">♥</text>`,
          ));
    }
    let o = i.parents.map((e) => t.get(e)),
      [s, c] = o;
    c &&
      Math.abs(s.x - c.x) === 260 &&
      family.edges.get(s.p.id).some(([e, t]) => t === `W` && e === c.p.id) &&
      (o = [{ x: (s.x + c.x) / 2, y: s.y - 52 }]);
    for (let t of o) {
      let r = t.y + 104,
        i = n - 38;
      currentTree.id !== `sample` || currentTree.people.length > 9
        ? a(`M` + t.x + ` ` + r + ` C` + t.x + ` ` + (i + 20) + ` ` + e + ` ` + (i - 20) + ` ` + e + ` ` + n)
        : a(`M` + t.x + ` ` + r + ` V` + i + ` H` + e + ` V` + n);
    }
  }
  ((treeCanvas.innerHTML =
    `<svg aria-hidden="true" width="` +
    canvasWidth +
    `" height="` +
    canvasHeight +
    `">` +
    n.join(``) +
    r.join(``) +
    `</svg>`),
    (byId(`status`).textContent = currentTree.people.some((e) => e.sibs.length)
      ? tr(`Dashed green lines connect siblings. Select a card for the exact relationship path.`)
      : tr(`Select a card to see connections, edit a photo or add a relative.`)),
    listMode ? renderList() : setZoom(zoom));
}
function setZoom(e) {
  ((zoom = Math.max(currentTree.people.length > 400 ? 0.2 : 0.025, Math.min(2, e))),
    (stageEl.style.width = canvasWidth * zoom + `px`),
    (stageEl.style.height = canvasHeight * zoom + `px`),
    (treeCanvas.style.transform = `scale(` + zoom + `)`),
    (zoomPercent.value = +(zoom * 100).toFixed(1) + `%`));
  let t = cardSlots.find((e) => e.p.id === focusId);
  ((viewportEl.scrollLeft = t.x * zoom - viewportEl.clientWidth / 2),
    (viewportEl.scrollTop =
      canvasHeight * zoom < viewportEl.clientHeight ? 0 : (t.y + 52) * zoom - viewportEl.clientHeight / 2),
    renderVisibleCards());
}
function renderVisibleCards() {
  if (listMode || !currentTree) return;
  let e = viewportEl.scrollLeft / zoom,
    t = viewportEl.scrollTop / zoom,
    n = viewportEl.clientWidth / zoom,
    r = viewportEl.clientHeight / zoom;
  for (let i of cardSlots) {
    let a = i.x > e - 250 && i.x < e + n + 250 && i.y > t - 200 && i.y < t + r + 200;
    (a && !i.el && ((i.el = personCard(i.p, i)), treeCanvas.append(i.el)),
      !a && i.el && (i.el.remove(), (i.el = null)));
  }
}
((viewportEl.onscroll = () => requestAnimationFrame(renderVisibleCards)),
  (window.onresize = renderVisibleCards));
function renderList() {
  let e = searchInput.value.trim().toLowerCase();
  (listEl.replaceChildren(), (listEl.scrollTop = 0));
  let t = currentTree.people.filter(
      (t) => !e || [t.name, t.house, t.village, ...family.relation(t.id)].join(` `).toLowerCase().includes(e),
    ),
    n = 0;
  function r() {
    let e = Math.min(t.length, n + 80);
    for (; n < e;) listEl.append(personCard(t[n++]));
  }
  (r(),
    (listEl.onscroll = () => {
      listEl.scrollTop + listEl.clientHeight > listEl.scrollHeight - 350 && r();
    }));
}
((searchInput.oninput = listViewBtn.onclick =
  () => {
    (setListMode(!0), renderList());
  }),
  (treeViewBtn.onclick = () => {
    ((searchInput.value = ``), setListMode(!1), setZoom(zoom));
  }),
  (backToMeBtn.onclick = () => {
    ((focusId = currentTree.me), setListMode(!1), renderTree());
  }),
  (zoomInBtn.onclick = () => setZoom(zoom + 0.1)),
  (zoomOutBtn.onclick = () => setZoom(zoom - 0.1)),
  (fitBtn.onclick = () =>
    setZoom(
      currentTree.people.length > 400
        ? 0.8
        : Math.min(1, (innerWidth - 16) / canvasWidth, (innerHeight * 0.65) / canvasHeight),
    )));
// ---- Member dialog: add / edit / delete ----
function renderPhotoPreview() {
  ((photoPreview.innerHTML = photoValue
    ? `<img alt="Profile">`
    : avatarSvg(
        dialogMode === `edit` && dialogPerson.sex === sexSelect.value
          ? dialogPerson.avatar
          : sexSelect.value === `M`
            ? 4
            : 5,
      )),
    photoValue && showPhoto(photoPreview.firstChild, photoValue),
    (clearPhotoBtn.hidden = !photoValue));
}
((sexSelect.onchange = renderPhotoPreview),
  (clearPhotoBtn.onclick = () => {
    (photoJob++, (photoInput.value = ``), (photoValue = ``), (saveBtn.disabled = !1), renderPhotoPreview());
  }),
  (photoInput.onchange = async () => {
    let e = photoInput.files[0];
    if (!e) return;
    let t = ++photoJob;
    saveBtn.disabled = !0;
    try {
      let n = await createImageBitmap(e),
        r = Math.min(n.width, n.height),
        i = document.createElement(`canvas`);
      ((i.width = i.height = 320),
        i.getContext(`2d`).drawImage(n, (n.width - r) / 2, (n.height - r) / 2, r, r, 0, 0, 320, 320),
        n.close(),
        t === photoJob && ((photoValue = i.toDataURL(`image/jpeg`, 0.85)), renderPhotoPreview()));
    } catch {
      alert(tr(`Unable to open this image. Try a JPG or PNG photo.`));
    } finally {
      t === photoJob && (saveBtn.disabled = !1);
    }
  }));
function offerCoParentLinks(e, t) {
  let n = currentTree.people.filter((n) => n.parents.length === 1 && n.parents[0] === e.id && n.id !== t);
  if (!n.length) return;
  let r = document.createElement(`small`);
  ((r.textContent = tr(`Also a parent of these children of {0}?`, e.name)), coParentOptions.append(r));
  for (let e of n) {
    let t = document.createElement(`label`),
      n = document.createElement(`input`);
    ((n.type = `checkbox`),
      (n.value = e.id),
      (t.style.flexDirection = `row`),
      t.append(n, document.createTextNode(e.name)),
      coParentOptions.append(t));
  }
}
function refreshRelativeOptions() {
  let e = family.nodes.get(relativeOfSelect.value);
  if (!e) return;
  ((kindSelect.options[1].disabled = e.parents.length >= 2),
    kindSelect.selectedOptions[0].disabled && (kindSelect.value = `C`),
    coParentOptions.replaceChildren(),
    kindSelect.value === `W` && offerCoParentLinks(e));
  let t = kindSelect.value === `P`,
    n = t
      ? e.parents
      : family.edges
          .get(e.id)
          .filter(([e, t]) => t === `W`)
          .map(([e]) => e);
  ((otherLinkLabel.hidden = ![`P`, `C`].includes(kindSelect.value) || !n.length),
    (siblingShareLabel.hidden = !t || !family.edges.get(e.id).some(([e, t]) => t === `S`)),
    (otherLinkText.textContent = t ? tr(`Also married to`) : tr(`Second parent`)),
    otherLinkSelect.replaceChildren(new Option(tr(`No additional link`), ``)));
  for (let e of n) otherLinkSelect.add(new Option(family.nodes.get(e).name, e));
}
relativeOfSelect.onchange = kindSelect.onchange = refreshRelativeOptions;
function openMemberDialog(e, t) {
  ((dialogMode = e), (dialogPerson = t), photoJob++, memberForm.reset(), (saveBtn.disabled = !1));
  let n = e === `edit`,
    r = e === `add`;
  ((dialogHeading.textContent = n ? tr(`Member profile`) : r ? tr(`Add a relative`) : tr(`Create your tree`)),
    (treeNameLabel.hidden = e !== `new`),
    (treeNameInput.required = e === `new`),
    (relativeOfLabel.hidden = kindLabel.hidden = !r),
    (otherLinkLabel.hidden = siblingShareLabel.hidden = !0),
    (viewFromHereBtn.hidden = addRelativeBtn.hidden = relationTrail.hidden = !n),
    (saveBtn.textContent = e === `new` ? tr(`Create tree`) : tr(`Save`)),
    relationTrail.replaceChildren(),
    coParentOptions.replaceChildren(),
    (deleteMemberBtn.hidden =
      !n ||
      t.id === currentTree.me ||
      family.edges.get(t.id).filter((e) => e[1] !== `S`).length > 1 ||
      family.edges.get(t.id).length !== 1));
  let i = n && isReadOnly();
  for (let e of memberForm.querySelectorAll(`input,select`)) e.disabled = i;
  if (
    ((saveBtn.hidden = i),
    (photoInput.parentElement.hidden = i),
    i && (addRelativeBtn.hidden = deleteMemberBtn.hidden = !0),
    n && !i)
  )
    for (let [e, n] of family.edges.get(t.id)) n === `W` && offerCoParentLinks(family.nodes.get(e), t.id);
  if (n) {
    ((nameInput.value = t.name),
      (houseInput.value = t.house || ``),
      (villageInput.value = t.village || ``),
      (sexSelect.value = t.sex),
      (birthInput.value = t.birth),
      (relationTrail.textContent =
        family.relation(t.id).join(` · `) +
        ` — ` +
        family.nodes.get(focusId).name +
        family
          .path(t.id)
          .map(([e, t]) => ` › ` + term(e, t) + ` (` + e.name + `)`)
          .join(``)),
      relationTrail.append(document.createElement(`br`)));
    for (let [e, n] of family.edges.get(t.id)) {
      let t = family.nodes.get(e),
        r = document.createElement(`button`);
      ((r.type = `button`),
        (r.textContent = term(t, n) + ` · ` + t.name),
        (r.onclick = () => openMemberDialog(`edit`, t)),
        relationTrail.append(r));
    }
  }
  if (r) {
    let e = document.createDocumentFragment();
    (currentTree.people.forEach((t, n) =>
      e.append(new Option(t.name + ` · ` + family.relation(t.id)[1] + ` (#` + (n + 1) + `)`, t.id)),
    ),
      relativeOfSelect.replaceChildren(e),
      (relativeOfSelect.value = t.id),
      refreshRelativeOptions());
  }
  prepareProfileExtras(n, t, i);
  ((photoValue = n ? t.pic : ``),
    renderPhotoPreview(),
    i && (clearPhotoBtn.hidden = !0),
    memberDialog.open || memberDialog.showModal(),
    (memberDialog.scrollTop = 0));
}
((newTreeBtn.onclick = () => openMemberDialog(`new`)),
  (addMemberBtn.onclick = () => openMemberDialog(`add`, family.nodes.get(focusId))),
  (addRelativeBtn.onclick = () => openMemberDialog(`add`, dialogPerson)),
  (viewFromHereBtn.onclick = () => {
    ((focusId = dialogPerson.id),
      memberDialog.close(),
      (searchInput.value = ``),
      setListMode(!1),
      renderTree());
  }),
  (cancelBtn.onclick = () => memberDialog.close()),
  (deleteMemberBtn.onclick = async () => {
    if (!confirm(tr(`Remove {0} from this tree?`, dialogPerson.name))) return;
    let e = structuredClone(currentTree);
    e.people = e.people.filter((e) => e.id !== dialogPerson.id);
    for (let t of e.people)
      for (let e of [`parents`, `partners`, `sibs`]) t[e] = t[e].filter((e) => e !== dialogPerson.id);
    try {
      (await saveTree(e),
        focusId === dialogPerson.id && (focusId = e.me),
        (currentTree = e),
        memberDialog.close(),
        renderTree());
    } catch (e) {
      alert(e.message);
    }
  }),
  (memberForm.onsubmit = async (e) => {
    e.preventDefault();
    let t = nameInput.value.trim();
    if (!t || (dialogMode === `new` && !treeNameInput.value.trim())) return alert(tr(`Please enter a name.`));
    saveBtn.disabled = !0;
    try {
      let e = structuredClone(currentTree),
        n = createPerson(t, sexSelect.value, birthInput.value, photoValue);
      if (
        (dialogMode === `new` &&
          (e = { id: crypto.randomUUID(), name: treeNameInput.value.trim(), me: n.id, people: [n] }),
        dialogMode === `edit`)
      ) {
        let r = e.people.find((e) => e.id === dialogPerson.id);
        (r.sex !== n.sex && (r.avatar = n.avatar),
          Object.assign(r, { name: t, sex: n.sex, birth: n.birth, pic: photoValue }),
          (n = r));
      }
      // optional details; left out of the saved profile when blank
      for (let [key, input] of [
        [`house`, houseInput],
        [`village`, villageInput],
      ]) {
        let value = input.value.trim();
        value ? (n[key] = value) : delete n[key];
      }
      collectProfileExtras(n);
      dialogMode === `add` &&
        attach(
          e,
          e.people.find((e) => e.id === relativeOfSelect.value),
          n,
          kindSelect.value,
          otherLinkLabel.hidden ? `` : otherLinkSelect.value,
          !siblingShareLabel.hidden && siblingShareCheckbox.checked,
        );
      let r = new Map(e.people.map((e) => [e.id, e]));
      for (let e of coParentOptions.querySelectorAll(`input:checked`)) r.get(e.value).parents.push(n.id);
      for (let t of e.people)
        for (let e of t.parents) {
          let n = r.get(e);
          if (n.birth && t.birth && n.birth >= t.birth)
            throw Error(tr(`{0} must be born before {1}.`, n.name, t.name));
        }
      if (
        (await saveTree(e),
        dialogMode === `new` &&
          (treeSelect.add(new Option(e.name, e.id)),
          (treeSelect.value = e.id),
          (focusId = e.me),
          (localStorage.cloudTree = e.id),
          (zoom = innerWidth < 720 ? 0.79 : 1)),
        (currentTree = e),
        memberDialog.close(),
        (searchInput.value = ``),
        setListMode(!1),
        renderTree(),
        dialogMode === `add`)
      ) {
        let e = cardSlots.find((e) => e.p.id === n.id);
        ((viewportEl.scrollLeft = e.x * zoom - viewportEl.clientWidth / 2),
          (viewportEl.scrollTop = (e.y + 52) * zoom - viewportEl.clientHeight / 2),
          renderVisibleCards());
      }
    } catch (e) {
      alert(e.message);
    } finally {
      saveBtn.disabled = !1;
    }
  }),
  // ---- Export a family file ----
  (byId(`downloadTree`).onclick = async () => {
    if (
      !currentTree ||
      !confirm(
        tr(
          `Download all names, dates and photos? Anyone with this file can read them. Keep the downloaded copy private. Copies cannot be revoked.`,
        ),
      )
    )
      return;
    let e = structuredClone(currentTree),
      t = byId(`downloadTree`);
    ((e.me = focusId), (t.disabled = !0));
    try {
      for (let n of e.people)
        if (isTreePortraitPath(e, n.pic)) {
          t.textContent = tr(`Loading photos…`);
          let e = await unwrap(portraits.download(n.pic));
          n.pic = await new Promise((t, n) => {
            let r = new FileReader();
            ((r.onload = () => t(r.result)), (r.onerror = () => n(r.error)), r.readAsDataURL(e));
          });
        }
      let n = new Blob([JSON.stringify({ format: `vamsam-1`, people: e.people, name: e.name, me: e.me })], {
        type: `application/json`,
      });
      if (n.size > 5e7) throw Error(tr(`This family exceeds the 50 MB file limit. Please use Share tree.`));
      let r = document.createElement(`a`);
      ((r.href = URL.createObjectURL(n)),
        (r.download = `Vamsam-family.json`),
        document.body.append(r),
        r.click(),
        r.remove(),
        setTimeout(() => URL.revokeObjectURL(r.href), 6e4),
        (noticeEl.textContent = tr(
          `Store this file privately. It contains photos and dates. Use Import family file to restore a copy.`,
        )));
    } catch (e) {
      showError(e);
    } finally {
      ((t.textContent = tr(`Download family file`)), (t.disabled = !1));
    }
  }));

// ---- Welcome page, account menu and sample tree ----
function showWelcome() {
  byId(`welcome`).hidden = loginForm.hidden = byId(`intro`).hidden = !1;
}
const accountMenu = byId(`accountMenu`);
// close the account menu when anything else is clicked, or after choosing an action in it
document.addEventListener(`click`, (event) => {
  for (const menu of [accountMenu, byId(`moreMenu`)])
    if (menu.open && (!menu.contains(event.target) || event.target.closest(`section button`))) menu.open = !1;
});

// A made-up family that signed-out visitors can explore. Nothing in it is saved.
function sampleTree() {
  const person = (id, name, sex, birth, avatar, links = {}) => ({
    id,
    name,
    sex,
    birth,
    pic: ``,
    avatar,
    parents: [],
    partners: [],
    sibs: [],
    ...links,
  });
  return {
    id: `sample`,
    name: `Sample family`,
    me: `s-me`,
    people: [
      person(`s-gf`, `Venkata Rao`, `M`, `1938-04-12`, 0, {
        partners: [`s-gm`],
        death: `2015-08-21`,
        village: `Tenali`,
        events: [{ kind: `work`, date: `1960-06-01`, note: `Began teaching at the village school` }],
        stories: [
          {
            title: `The mango orchard`,
            text: `Every summer he gathered all the grandchildren under the big mango tree and told stories until the lamps were lit.`,
            at: `2026-01-01`,
          },
        ],
      }),
      person(`s-gm`, `Lakshmi`, `F`, `1942-09-03`, 1),
      person(`s-dad`, `Ramesh`, `M`, `1965-01-20`, 2, {
        parents: [`s-gf`, `s-gm`],
        partners: [`s-mom`],
        events: [{ kind: `marriage`, date: `1990-05-18`, note: `Married Sujatha in Vijayawada` }],
      }),
      person(`s-aunt`, `Padma`, `F`, `1968-06-15`, 3, { parents: [`s-gf`, `s-gm`], sibs: [`s-dad`] }),
      person(`s-mom`, `Sujatha`, `F`, `1969-11-08`, 6),
      person(`s-me`, `Arjun`, `M`, `1993-03-27`, 4, { parents: [`s-dad`, `s-mom`], partners: [`s-wife`] }),
      person(`s-sis`, `Divya`, `F`, `1996-12-02`, 5, { parents: [`s-dad`, `s-mom`], sibs: [`s-me`] }),
      person(`s-wife`, `Meera`, `F`, `1994-07-19`, 6),
      person(`s-kid`, `Anika`, `F`, `2021-05-30`, 5, { parents: [`s-me`, `s-wife`] }),
    ],
  };
}
function enterSample() {
  document.body.classList.add(`sample`);
  byId(`welcome`).hidden = byId(`intro`).hidden = !0;
  byId(`sampleBar`).hidden = accountEl.hidden = !1;
  treeRow = null;
  currentTree = sampleTree();
  validateTree(currentTree);
  focusId = currentTree.me;
  refreshToolbar();
  setListMode(!1);
  renderTree();
  scrollTo(0, 0);
}
byId(`sampleBtn`).onclick = enterSample;
byId(`exitSample`).onclick = () => location.reload();

// ---- Sharing ----
// Sharing by email needs the two database functions in supabase/sharing.sql.
// Until they are installed, the dialog falls back to the older way:
// the relative sends their account ID (My account > Copy my ID).
let emailSharing = !0;
const isMissingFunction = (error) =>
  error?.code === `PGRST202` ||
  error?.code === `42883` ||
  /could not find the function/i.test(error?.message || ``);

async function openShareDialog(keepMessage) {
  const dialog = byId(`access`),
    list = byId(`editors`),
    message = byId(`shareMsg`);
  if (!keepMessage) message.textContent = ``;
  let emails = new Map();
  if (emailSharing) {
    const { data, error } = await supabase.rpc(`tree_access_list`, { p_tree: treeRow.id });
    if (!error) emails = new Map((data || []).map((row) => [row.user_id, row.email]));
    else if (isMissingFunction(error)) emailSharing = !1;
    else message.textContent = error.message;
  }
  byId(`emailLabel`).hidden = !emailSharing;
  byId(`idLabel`).hidden = emailSharing;
  byId(`accessHelp`).textContent = emailSharing
    ? tr(
        `Use the email your relative signs in with. Viewers see all profiles and photos. Editors can also add, edit and delete people. Only you can change access.`,
      )
    : tr(
        `Ask your relative to create an account and send you their account ID (My account, then Copy my ID). Viewers see all profiles and photos. Editors can also add, edit and delete people.`,
      );
  list.replaceChildren();
  for (const id of [...treeRow.editors, ...(treeRow.viewers || [])]) {
    const button = document.createElement(`button`);
    button.textContent = treeRow.editors.includes(id)
      ? tr(`Remove editor · {0}`, emails.get(id) || id)
      : tr(`Remove viewer · {0}`, emails.get(id) || id);
    button.style.overflowWrap = `anywhere`;
    button.onclick = async () => {
      try {
        await updateTreeRow({
          editors: treeRow.editors.filter((other) => other !== id),
          viewers: (treeRow.viewers || []).filter((other) => other !== id),
        });
        await openShareDialog();
      } catch (error) {
        alert(error.message);
      }
    };
    list.append(button);
  }
  byId(`waInvite`).href =
    `https://wa.me/?text=` +
    encodeURIComponent(
      tr(`Join our family tree “{0}” on Vamsam: {1}`, currentTree.name, location.origin + location.pathname) +
        `\n` +
        tr(
          `Create an account with your email, then tell me which email you used so I can share the tree with you.`,
        ),
    );
  if (!dialog.open) dialog.showModal();
}

async function grantAccess() {
  const message = byId(`shareMsg`),
    permission = byId(`permission`).value, // 'viewers' or 'editors'
    button = byId(`grant`);
  button.disabled = !0;
  try {
    if (emailSharing) {
      const email = byId(`shareEmail`).value.trim();
      if (!/^\S+@\S+\.\S+$/.test(email)) {
        message.textContent = tr(`Enter your relative’s email address.`);
        return;
      }
      const { data, error } = await supabase.rpc(`tree_share_by_email`, {
        p_tree: treeRow.id,
        p_email: email,
        p_role: permission === `editors` ? `editor` : `viewer`,
      });
      if (error && !isMissingFunction(error)) throw Error(error.message);
      if (error) {
        emailSharing = !1;
        await openShareDialog();
        message.textContent = tr(`Sharing by email is not set up yet. Use their account ID instead.`);
        return;
      }
      if (data === `no_account`) {
        message.textContent = tr(
          `No account uses {0} yet. Ask them to create an account on this site with that email, then save again.`,
          email,
        );
        return;
      }
      if (data === `self`) {
        message.textContent = tr(`That is your own email.`);
        return;
      }
      // the database changed who has access: read the new list and revision
      const fresh = await unwrap(
        treesTable().select(`id,revision,owner_id,editors,viewers`).eq(`id`, treeRow.id).single(),
      );
      treeRow = { ...treeRow, ...fresh };
      byId(`shareEmail`).value = ``;
      await openShareDialog(!0);
      message.textContent =
        permission === `editors`
          ? tr(
              `{0} can now view and edit this tree. It appears for them after they sign in or choose Refresh trees.`,
              email,
            )
          : tr(
              `{0} can now view this tree. It appears for them after they sign in or choose Refresh trees.`,
              email,
            );
      return;
    }
    const id = byId(`editorID`).value.trim();
    if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id) || id === userId) {
      message.textContent = tr(`Enter another account’s unique ID.`);
      return;
    }
    const next = {
      editors: treeRow.editors.filter((other) => other !== id),
      viewers: (treeRow.viewers || []).filter((other) => other !== id),
    };
    next[permission].push(id);
    await updateTreeRow(next);
    byId(`editorID`).value = ``;
    await openShareDialog(!0);
    message.textContent = tr(`Access saved.`);
  } catch (error) {
    message.textContent = error.message;
  } finally {
    button.disabled = !1;
  }
}

// ---- Birthdays and remembrance this month ----
function renderMoments() {
  const line = byId(`moments`),
    now = new Date(),
    month = now.getMonth() + 1,
    monthName = now.toLocaleString(dateLocale, { month: `short` });
  const thisMonth = (field, people) =>
    people
      .filter((person) => person[field] && +person[field].slice(5, 7) === month)
      .map((person) => ({ name: person.name, day: +person[field].slice(8, 10) }))
      .sort((a, b) => a.day - b.day)
      .map(
        ({ name, day }) => `${name} (${day} ${monthName}${day === now.getDate() ? `, ` + tr(`today`) : ``})`,
      )
      .join(` · `);
  const birthdays = thisMonth(
      `birth`,
      currentTree.people.filter((person) => !person.death),
    ),
    remembering = thisMonth(`death`, currentTree.people);
  line.textContent = [
    birthdays && tr(`Birthdays this month: {0}`, birthdays),
    remembering && tr(`Remembering this month: {0}`, remembering),
  ]
    .filter(Boolean)
    .join(`\n`);
  line.hidden = !line.textContent;
}

// ---- How are we related? ----
// Uses the same kinship rules as the cards (public/model.js), seen from each of the two people.
const relateA = byId(`relateA`),
  relateB = byId(`relateB`);
function showRelation() {
  const out = byId(`relateOut`),
    a = currentTree.people.find((person) => person.id === relateA.value),
    b = currentTree.people.find((person) => person.id === relateB.value);
  out.replaceChildren();
  if (!a || !b || a === b) {
    out.textContent = tr(`Choose two different people.`);
    return;
  }
  const sentence = (who, whose, [telugu, english]) => {
    const p = document.createElement(`p`),
      term = document.createElement(`em`);
    term.lang = `te`;
    term.textContent = telugu;
    p.append(tr(`{0} is {1}’s`, who.name, whose.name) + ` `, term, ` · ${english}`);
    return p;
  };
  const fromA = model(currentTree, a.id),
    fromB = model(currentTree, b.id),
    path = document.createElement(`small`);
  path.textContent =
    a.name +
    fromA
      .path(b.id)
      .map(([person, kind]) => ` › ` + term(person, kind) + ` (` + person.name + `)`)
      .join(``);
  out.append(sentence(b, a, fromA.relation(b.id)), sentence(a, b, fromB.relation(a.id)), path);
}
byId(`relateBtn`).onclick = () => {
  const options = () => currentTree.people.map((person) => new Option(person.name, person.id));
  relateA.replaceChildren(...options());
  relateB.replaceChildren(...options());
  relateA.value = focusId;
  relateB.value = (currentTree.people.find((person) => person.id !== focusId) || currentTree.people[0]).id;
  showRelation();
  byId(`relate`).showModal();
};
relateA.onchange = relateB.onchange = showRelation;

// ---- Date of passing, life events and stories (kept inside each profile) ----
const EVENT_LABELS = {
  marriage: `Marriage`,
  education: `Education`,
  work: `Work`,
  moved: `Moved`,
  other: `Other`,
};
const deathInput = byId(`death`);
let draftEvents = [],
  draftStories = [],
  extrasReadOnly = !1;
const formatDate = (iso) =>
  new Date(iso + `T00:00:00`).toLocaleDateString(dateLocale, {
    day: `numeric`,
    month: `short`,
    year: `numeric`,
  });

// called whenever the member dialog opens
function prepareProfileExtras(isEdit, person, readOnly) {
  extrasReadOnly = !!readOnly;
  deathInput.value = (isEdit && person.death) || ``;
  draftEvents = isEdit ? structuredClone(person.events || []) : [];
  draftStories = isEdit ? structuredClone(person.stories || []) : [];
  byId(`deathLabel`).hidden = dialogMode === `new` || (extrasReadOnly && !deathInput.value);
  byId(`eventsBox`).hidden = !isEdit || (extrasReadOnly && !draftEvents.length);
  byId(`storiesBox`).hidden = !isEdit || (extrasReadOnly && !draftStories.length);
  byId(`eventAdd`).hidden = byId(`storyAdd`).hidden = extrasReadOnly;
  renderEntries();
}
function renderEntries() {
  const entry = (title, body, remove) => {
    const box = document.createElement(`div`),
      heading = document.createElement(`b`);
    box.className = `entry`;
    if (!extrasReadOnly) {
      const button = document.createElement(`button`);
      button.type = `button`;
      button.textContent = tr(`Remove`);
      button.onclick = remove;
      box.append(button);
    }
    heading.textContent = title;
    box.append(heading);
    if (body) {
      const text = document.createElement(`p`);
      text.textContent = body;
      box.append(text);
    }
    return box;
  };
  const drop = (list, item) => () => {
    list.splice(list.indexOf(item), 1);
    renderEntries();
  };
  byId(`eventList`).replaceChildren(
    ...[...draftEvents]
      .sort((a, b) => (a.date || `9999`).localeCompare(b.date || `9999`))
      .map((event) =>
        entry(
          tr(EVENT_LABELS[event.kind]) + (event.date ? ` · ` + formatDate(event.date) : ``),
          event.note,
          drop(draftEvents, event),
        ),
      ),
  );
  byId(`storyList`).replaceChildren(
    ...draftStories.map((story) => entry(story.title || tr(`Story`), story.text, drop(draftStories, story))),
  );
}
function addEvent() {
  const note = byId(`eventNote`).value.trim(),
    date = byId(`eventDate`).value;
  if (!note && !date) return alert(tr(`Add a date or some details for the event.`));
  if (draftEvents.length >= 40) return alert(tr(`This profile has the most life events it can hold.`));
  draftEvents.push({ kind: byId(`eventKind`).value, date, note });
  byId(`eventNote`).value = byId(`eventDate`).value = ``;
  renderEntries();
}
function addStory() {
  const text = byId(`storyText`).value.trim();
  if (!text) return alert(tr(`Write the story first.`));
  if (draftStories.length >= 30) return alert(tr(`This profile has the most stories it can hold.`));
  draftStories.push({
    title: byId(`storyTitle`).value.trim(),
    text,
    at: new Date().toISOString().slice(0, 10),
  });
  byId(`storyTitle`).value = byId(`storyText`).value = ``;
  renderEntries();
}
byId(`eventAddBtn`).onclick = addEvent;
byId(`storyAddBtn`).onclick = addStory;

// called when the member dialog is saved, before the tree is stored
function collectProfileExtras(person) {
  if (dialogMode === `new`) return;
  if (dialogMode === `edit`) {
    // anything typed but not yet added still counts
    if (byId(`storyText`).value.trim()) addStory();
    if (byId(`eventNote`).value.trim() || byId(`eventDate`).value) addEvent();
  }
  const death = deathInput.value;
  if (death && person.birth && death < person.birth)
    throw Error(tr(`The date of passing is before the birth date.`));
  death ? (person.death = death) : delete person.death;
  if (dialogMode === `edit`) {
    draftEvents.length ? (person.events = draftEvents) : delete person.events;
    draftStories.length ? (person.stories = draftStories) : delete person.stories;
  }
}

// ---- Family timeline ----
function familyTimeline() {
  const items = [];
  for (const person of currentTree.people) {
    if (person.birth) items.push({ date: person.birth, text: tr(`{0} was born`, person.name) });
    for (const event of person.events || [])
      if (event.date)
        items.push({
          date: event.date,
          text: `${person.name}: ${tr(EVENT_LABELS[event.kind])}${event.note ? ` · ` + event.note : ``}`,
        });
    if (person.death) items.push({ date: person.death, text: tr(`{0} passed away`, person.name) });
  }
  return items.sort((a, b) => a.date.localeCompare(b.date));
}
byId(`timelineBtn`).onclick = () => {
  const out = byId(`timelineOut`),
    items = familyTimeline();
  out.replaceChildren();
  if (!items.length) out.textContent = tr(`Add birth dates or life events to see the family timeline.`);
  let year = ``;
  for (const item of items) {
    if (item.date.slice(0, 4) !== year) {
      year = item.date.slice(0, 4);
      const heading = document.createElement(`h4`);
      heading.textContent = year;
      out.append(heading);
    }
    const row = document.createElement(`p`),
      when = document.createElement(`time`);
    when.dateTime = item.date;
    when.textContent = new Date(item.date + `T00:00:00`).toLocaleDateString(dateLocale, {
      day: `numeric`,
      month: `short`,
    });
    row.append(when, ` ` + item.text);
    out.append(row);
  }
  byId(`timeline`).showModal();
};

// ---- Print the whole tree on one landscape page ----
// The screen view only draws the cards that are in view, so before printing every card is drawn
// and the tree is scaled to fit; afterwards the normal view is restored.
addEventListener(`beforeprint`, () => {
  if (!currentTree || accountEl.hidden) return;
  setListMode(!1);
  for (const slot of cardSlots)
    if (!slot.el) {
      slot.el = personCard(slot.p, slot);
      treeCanvas.append(slot.el);
    }
  const scale = Math.min(1, 1000 / canvasWidth, 540 / canvasHeight); // fits A4 and Letter landscape
  stageEl.style.width = canvasWidth * scale + `px`;
  stageEl.style.height = canvasHeight * scale + `px`;
  treeCanvas.style.transform = `scale(` + scale + `)`;
});
addEventListener(`afterprint`, () => {
  if (currentTree && !accountEl.hidden) setZoom(zoom);
});
byId(`printBtn`).onclick = () => print();

// ---- Kids' quiz: what do you call this relative? ----
const QUIZ_POOL = [
  [`అమ్మ`, `Mother`],
  [`నాన్న`, `Father`],
  [`అక్క`, `Elder sister`],
  [`అన్నయ్య`, `Elder brother`],
  [`తాతయ్య`, `Grandfather`],
  [`అమ్మమ్మ`, `Maternal grandmother`],
  [`మేనమామ`, `Mother’s brother`],
  [`పిన్ని`, `Mother’s younger sister`],
  [`బాబాయి`, `Father’s younger brother`],
  [`మేనత్త`, `Father’s sister`],
];
let quiz = null;
const shuffled = (list) => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};
function startQuiz() {
  // only relatives with a single clear term, as seen by the person the tree is viewed from
  const candidates = currentTree.people
    .filter((person) => person.id !== focusId)
    .map((person) => ({ person, terms: family.relation(person.id) }))
    .filter(({ terms }) => !terms[1].includes(` › `));
  quiz = { all: candidates, questions: shuffled(candidates).slice(0, 5), index: 0, score: 0 };
  showQuizQuestion();
  byId(`quiz`).open || byId(`quiz`).showModal();
}
function showQuizQuestion() {
  const progress = byId(`quizProgress`),
    question = byId(`quizQuestion`),
    options = byId(`quizOptions`),
    feedback = byId(`quizFeedback`),
    next = byId(`quizNext`);
  options.replaceChildren();
  feedback.textContent = ``;
  next.hidden = !0;
  if (!quiz.questions.length) {
    progress.textContent = ``;
    question.textContent = tr(`Add a few more relatives to play the quiz.`);
    return;
  }
  if (quiz.index >= quiz.questions.length) {
    progress.textContent = ``;
    question.textContent = tr(`You got {0} out of {1}!`, quiz.score, quiz.questions.length);
    next.textContent = tr(`Play again`);
    next.hidden = !1;
    next.onclick = startQuiz;
    return;
  }
  const { person, terms } = quiz.questions[quiz.index];
  progress.textContent = tr(
    `Question {0} of {1} · Score {2}`,
    quiz.index + 1,
    quiz.questions.length,
    quiz.score,
  );
  question.textContent = tr(`{0}, what do you call {1}?`, family.nodes.get(focusId).name, person.name);
  // three wrong answers: other terms from this family first, then common ones
  const wrong = [];
  for (const candidate of [...shuffled(quiz.all.map((c) => c.terms)), ...shuffled(QUIZ_POOL)])
    if (wrong.length < 3 && candidate[0] !== terms[0] && !wrong.some((w) => w[0] === candidate[0]))
      wrong.push(candidate);
  for (const choice of shuffled([terms, ...wrong])) {
    const button = document.createElement(`button`),
      telugu = document.createElement(`em`),
      english = document.createElement(`small`);
    button.type = `button`;
    telugu.lang = `te`;
    telugu.textContent = choice[0];
    english.textContent = choice[1];
    button.append(telugu, english);
    button.onclick = () => {
      const correct = choice === terms;
      for (const other of options.children) other.disabled = !0;
      button.className = correct ? `right` : `wrong`;
      if (!correct)
        [...options.children].find((other) => other.firstChild.textContent === terms[0]).className = `right`;
      correct && quiz.score++;
      feedback.textContent = correct
        ? tr(`Yes! {0} is your {1} ({2}).`, person.name, terms[0], terms[1])
        : tr(`Not quite. {0} is your {1} ({2}).`, person.name, terms[0], terms[1]);
      quiz.index++;
      next.textContent = quiz.index >= quiz.questions.length ? tr(`See my score`) : tr(`Next`);
      next.hidden = !1;
      next.onclick = showQuizQuestion;
    };
    options.append(button);
  }
}
byId(`quizBtn`).onclick = startQuiz;

// ---- Find people who may have been added twice ----
function findDuplicates() {
  const groups = new Map();
  for (const person of currentTree.people) {
    const key =
      person.name
        .toLowerCase()
        .replace(/[.\s]+/g, ` `)
        .trim() +
      `|` +
      person.sex;
    groups.set(key, [...(groups.get(key) || []), person]);
  }
  const pairs = [];
  for (const group of groups.values())
    for (let i = 0; i < group.length; i++)
      for (let j = i + 1; j < group.length; j++)
        if (!group[i].birth || !group[j].birth || group[i].birth === group[j].birth)
          pairs.push([group[i], group[j]]);
  return pairs;
}
byId(`dupesBtn`).onclick = () => {
  const out = byId(`dupesOut`),
    pairs = findDuplicates(),
    describe = (person) =>
      family.relation(person.id)[1] + (person.birth ? tr(`, born {0}`, person.birth.slice(0, 4)) : ``);
  out.replaceChildren();
  if (!pairs.length) out.textContent = tr(`No likely duplicates found.`);
  for (const [first, second] of pairs) {
    const box = document.createElement(`div`),
      heading = document.createElement(`b`),
      detail = document.createElement(`p`);
    box.className = `entry`;
    heading.textContent = tr(`{0} appears twice`, first.name);
    detail.textContent = `${describe(first)}\n${describe(second)}`;
    box.append(heading, detail);
    [first, second].forEach((person, index) => {
      const button = document.createElement(`button`);
      button.type = `button`;
      button.textContent = index ? tr(`Open second profile`) : tr(`Open first profile`);
      button.onclick = () => {
        byId(`dupes`).close();
        openMemberDialog(`edit`, person);
      };
      box.append(button);
    });
    out.append(box);
  }
  byId(`dupes`).showModal();
};

// ---- Language switch (English / Telugu) ----
byId(`langBtn`).textContent = lang === `te` ? `English` : `తెలుగు`;
byId(`langBtn`).onclick = () => setLanguage(lang === `te` ? `en` : `te`);
