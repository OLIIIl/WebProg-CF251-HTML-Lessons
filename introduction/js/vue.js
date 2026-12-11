(() => {
  const mount = document.getElementById("gallery-app");
  if (!mount) return;

  if (!window.Vue) {
    mount.textContent = "The gallery could not load. Check your internet connection and refresh.";
    return;
  }

  const { createApp, ref, computed, watch, nextTick } = Vue;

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

  createApp({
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
  }).mount(mount);
})();
