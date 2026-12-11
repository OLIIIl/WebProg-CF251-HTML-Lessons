(() => {
  if (!window.Vue) {
    ["gallery-app", "guestbook-app"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = "This section could not load. Check your internet connection and refresh.";
    });
    return;
  }

  const { createApp, ref, reactive, computed, watch, nextTick } = Vue;

  const PHOTO_DIR = "../photos/";

  const photos = [
    { file: "1.jpg",  album: "Album 1", caption: "Photo 1" },
    { file: "2.jpg",  album: "Album 1", caption: "Photo 2" },
    { file: "3.jpg",  album: "Album 1", caption: "Photo 3" },
    { file: "4.jpg",  album: "Album 1", caption: "Photo 4" },
    { file: "5.jpg",  album: "Album 1", caption: "Photo 5" },
    { file: "6.jpg",  album: "Album 2", caption: "Photo 6" },
    { file: "7.jpg",  album: "Album 2", caption: "Photo 7" },
    { file: "8.jpg",  album: "Album 2", caption: "Photo 8" },
    { file: "9.jpg",  album: "Album 2", caption: "Photo 9" },
    { file: "10.jpg", album: "Album 2", caption: "Photo 10" }
  ];

  const pad = (n) => String(n).padStart(2, "0");

  const PhotoGallery = {
    template: `
      <div class="viewer" ref="root" tabindex="0" role="region" aria-label="Photo gallery" @keydown="onKey">
        <div class="viewer-bar">
          <div class="tabs" role="group" aria-label="Filter by album">
            <button v-for="a in albums" :key="a.name" type="button" class="tab"
                    :aria-pressed="a.name === album" @click="setAlbum(a.name)">
              {{ a.name }} ({{ a.count }})
            </button>
          </div>
        </div>

        <div class="gl-stage">
          <img v-if="active" class="gl-main" :src="photoUrl(active)" :alt="active.caption">
          <p v-else class="gl-empty">No photos in this album.</p>

          <button type="button" class="gl-nav gl-prev" aria-label="Previous photo"
                  :disabled="!active || index === 0" @click="move(-1); focusRoot()">&lsaquo;</button>
          <button type="button" class="gl-nav gl-next" aria-label="Next photo"
                  :disabled="!active || index >= filtered.length - 1" @click="move(1); focusRoot()">&rsaquo;</button>
        </div>

        <div class="gl-strip" ref="strip" role="group" aria-label="Thumbnails">
          <button v-for="(p, i) in filtered" :key="p.file" type="button" class="gl-thumb"
                  :class="{ active: i === index }" :aria-label="'Show ' + p.caption"
                  :aria-current="i === index ? 'true' : null" tabindex="-1"
                  @click="select(i); focusRoot()">
            <img :src="thumbUrl(p)" alt="" loading="lazy">
          </button>
        </div>

        <p class="viewer-status" role="status">{{ status }}</p>
      </div>
    `,

    setup() {
      const album = ref("All");
      const index = ref(0);
      const root = ref(null);
      const strip = ref(null);

      const albums = computed(() =>
        ["All", ...new Set(photos.map((p) => p.album))].map((name) => ({
          name,
          count: name === "All" ? photos.length : photos.filter((p) => p.album === name).length
        }))
      );

      const filtered = computed(() =>
        album.value === "All" ? photos : photos.filter((p) => p.album === album.value)
      );

      const active = computed(() => filtered.value[index.value] || null);

      const status = computed(() => {
        if (!active.value) return `$ 0/0 | album: ${album.value}`;
        return `$ ${pad(index.value + 1)}/${pad(filtered.value.length)} | ${active.value.file} | "${active.value.caption}" | album: ${album.value} | ← → to browse`;
      });

      const photoUrl = (p) => encodeURI(PHOTO_DIR + p.file);
      const thumbUrl = (p) => encodeURI(PHOTO_DIR + (p.thumb || p.file));

      const setAlbum = (name) => {
        album.value = name;
        index.value = 0;
      };

      const select = (i) => { index.value = i; };

      const move = (step) => {
        const last = filtered.value.length - 1;
        if (last < 0) return;
        index.value = Math.min(Math.max(index.value + step, 0), last);
      };

      const focusRoot = () => {
        if (root.value) root.value.focus({ preventScroll: true });
      };

      const onKey = (e) => {
        if (e.target.closest(".tabs")) return;

        if (e.key === "ArrowRight" || e.key === "ArrowDown") {
          move(1);
        } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
          move(-1);
        } else if (e.key === "Home") {
          index.value = 0;
        } else if (e.key === "End") {
          index.value = Math.max(filtered.value.length - 1, 0);
        } else {
          return;
        }
        e.preventDefault();
      };

      watch([index, album], () => {
        nextTick(() => {
          const s = strip.value;
          const thumb = s && s.children[index.value];
          if (!thumb) return;

          const left = thumb.offsetLeft;
          const right = left + thumb.offsetWidth;
          if (left < s.scrollLeft) {
            s.scrollLeft = left - 8;
          } else if (right > s.scrollLeft + s.clientWidth) {
            s.scrollLeft = right - s.clientWidth + 8;
          }
        });
      });

      return {
        album, index, root, strip,
        albums, filtered, active, status,
        photoUrl, thumbUrl, setAlbum, select, move, focusRoot, onKey
      };
    }
  };

  const Guestbook = {
    template: `
      <div class="viewer gb">
        <div class="viewer-bar">
          <span class="viewer-label">leave a message</span>
          <span class="viewer-label">{{ entries.length }} {{ entries.length === 1 ? "entry" : "entries" }}</span>
        </div>

        <div class="split">
          <form class="gb-form" novalidate @submit.prevent="submit">
            <div class="gb-row">
              <div class="gb-field">
                <label for="gb-name">Name</label>
                <input id="gb-name" class="input" type="text" maxlength="40" autocomplete="name" v-model="form.name">
              </div>
              <div class="gb-field">
                <label for="gb-role">You are a</label>
                <select id="gb-role" class="input" v-model="form.role">
                  <option v-for="r in roles" :key="r" :value="r">{{ r }}</option>
                </select>
              </div>
            </div>

            <div class="gb-field">
              <span id="gb-rating-label">Rate this site</span>
              <div class="gb-stars-row" role="group" aria-labelledby="gb-rating-label">
                <button v-for="n in 5" :key="n" type="button" class="gb-star" :class="{ on: n <= form.rating }"
                        :aria-pressed="n === form.rating" :aria-label="n + (n === 1 ? ' star' : ' stars')"
                        @click="form.rating = form.rating === n ? 0 : n">&#9733;</button>
              </div>
            </div>

            <fieldset class="gb-field">
              <legend>What did you like?</legend>
              <div class="gb-checks">
                <label v-for="l in likes" :key="l">
                  <input type="checkbox" :value="l" v-model="form.liked"> {{ l }}
                </label>
              </div>
            </fieldset>

            <div class="gb-field">
              <label for="gb-comment">Comment</label>
              <textarea id="gb-comment" class="input" rows="3" :maxlength="MAX" v-model="form.comment"></textarea>
              <span class="gb-count">{{ form.comment.length }}/{{ MAX }}</span>
            </div>

            <ul v-if="errors.length" class="gb-errors" role="alert">
              <li v-for="e in errors" :key="e">{{ e }}</li>
            </ul>

            <div class="gb-actions">
              <button type="submit" class="btn">Sign guestbook</button>
              <button type="button" class="btn" @click="reset">Clear</button>
            </div>
          </form>

          <div class="gb-entries" role="log" aria-label="Guestbook entries">
            <p v-if="!entries.length" class="gb-empty">No entries yet. Be the first to sign.</p>
            <article v-for="e in entries" :key="e.id" class="gb-entry">
              <p class="gb-head">
                <strong>{{ e.name }}</strong>
                <span class="gb-meta">{{ e.role }}</span>
                <span v-if="e.rating" class="gb-rating" :aria-label="e.rating + ' out of 5 stars'">{{ "\\u2605".repeat(e.rating) }}</span>
              </p>
              <p class="gb-text">{{ e.comment }}</p>
              <ul v-if="e.liked.length" class="tag-list">
                <li v-for="l in e.liked" :key="l">{{ l }}</li>
              </ul>
              <p class="gb-meta">{{ e.date }}</p>
            </article>
          </div>
        </div>

        <p class="viewer-status" role="status">{{ status }}</p>
      </div>
    `,

    setup() {
      const roles = ["Classmate", "Professor", "Recruiter", "Visitor"];
      const likes = ["Design", "Content", "Photos", "Certificates"];
      const MAX = 200;

      const blank = () => ({ name: "", role: "Visitor", rating: 0, liked: [], comment: "" });
      const form = reactive(blank());
      const errors = ref([]);
      const entries = ref([]);
      const lastAdded = ref("");
      let nextId = 1;

      const status = computed(() => {
        const count = entries.value.length;
        const base = `$ ${count} ${count === 1 ? "entry" : "entries"} | not saved, cleared on refresh`;
        return lastAdded.value ? `${base} | added: ${lastAdded.value}` : base;
      });

      const reset = () => {
        Object.assign(form, blank());
        errors.value = [];
      };

      const submit = () => {
        const name = form.name.trim();
        const comment = form.comment.trim();
        const problems = [];
        if (!name) problems.push("Name is required.");
        if (comment.length < 5) problems.push("Comment needs at least 5 characters.");
        errors.value = problems;
        if (problems.length) return;

        entries.value.unshift({
          id: nextId++,
          name,
          role: form.role,
          rating: form.rating,
          liked: [...form.liked],
          comment,
          date: new Date().toLocaleString([], { dateStyle: "medium", timeStyle: "short" })
        });
        lastAdded.value = name;
        reset();
      };

      return { roles, likes, MAX, form, errors, entries, status, reset, submit };
    }
  };

  const mountApp = (id, component) => {
    const el = document.getElementById(id);
    if (el) createApp(component).mount(el);
  };

  mountApp("gallery-app", PhotoGallery);
  mountApp("guestbook-app", Guestbook);
})();
