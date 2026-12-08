import { SCROLL_ANCHOR_KEY } from '~/utils/constants.ts';

/**
 * Restores the scroll position of the `.v-main` container from an anchor
 * that was previously persisted in sessionStorage.
 *
 * Expected sessionStorage entry (JSON.stringify'ed):
 *   { idx: string; top: number; listId: string }
 * - `idx`: value of the anchor element's data attribute (see `dataAttrName`)
 * - `top`: offset of that element's top edge from the top of the screen,
 *          i.e. the `top` value of `getBoundingClientRect()` when it was saved
 *
 * @param dataAttrName - name of the data attribute to match against, as the
 *                       `dataset` key (e.g. 'entryIdx' for `data-entry-idx`)
 */
export const useListScrollAnchor = (dataAttrName: string) => {
  const route = useRoute()
  let listId = '';

  onMounted(async () => {
    if (!import.meta.client) {
      return
    }

    const raw = sessionStorage.getItem(SCROLL_ANCHOR_KEY)
    if (!raw) {
      return
    }

    let anchor: { idx: string; top: number; listId: string }
    try {
      anchor = JSON.parse(raw)
    } catch {
      return
    }
    if (
        typeof anchor?.idx !== 'string' || !anchor.idx ||
        typeof anchor?.top !== 'number' || !isFinite(anchor.top) ||
        typeof anchor?.listId !== 'string'
    ) {
      return
    }

    const rawListId = route.params?.['document'];

    if (typeof rawListId === 'string') {
      // base64-encode the list ID to avoid any issues with special characters
      listId = btoa(rawListId);
    }

    if (anchor.listId !== listId) {
      return;
    }

    const container = document.querySelector<HTMLElement>('.v-layout > .v-main')
    if (!container || !container.getBoundingClientRect) {
      return
    }

    // 'entryIdx' -> '[data-entry-idx]'
    const attrName = `data-${dataAttrName.replace(/([A-Z])/g, '-$1').toLowerCase()}`
    const findAnchorEl = () => {
      for (const el of container.querySelectorAll<HTMLElement>(`[${attrName}]`)) {
        if (el.dataset[dataAttrName] === anchor.idx) {
          return el
        }
      }
      return null
    }

    // The list may render after mount, so wait until the element exists
    const anchorEl = await until(findAnchorEl)
      .toBeTruthy({ timeout: 1000 })
      .catch(() => null)
    if (!anchorEl || !anchorEl.getBoundingClientRect) {
      return
    }

    // Distance of the element's top edge from the top of the scrollable content
    const elTopInContent =
      anchorEl.getBoundingClientRect().top
      - container.getBoundingClientRect().top
      + container.scrollTop

    // Scroll so the element ends up at the recorded distance from the top of the screen
    container.scrollTo({ top: Math.max(0, elTopInContent - anchor.top), behavior: 'instant' })
  })

  onBeforeUnmount(() => {
    const rawListId = route.params?.['document'];
    listId = ''

    if (typeof rawListId === 'string') {
      // base64-encode the list ID to avoid any issues with special characters
      listId = btoa(rawListId);
    }

    const vToolbarElement = document.querySelector('.v-layout > .v-toolbar > .v-toolbar__content')
    let topMargin = 64
    if (vToolbarElement && vToolbarElement.getBoundingClientRect) {
      const toolbarBounds = vToolbarElement.getBoundingClientRect()
      topMargin = toolbarBounds.top + toolbarBounds.height
    }

    const attrName = `data-${dataAttrName.replace(/([A-Z])/g, '-$1').toLowerCase()}`
    const elements = document.querySelectorAll<HTMLElement>(`[${attrName}]`)
    let anchorSet = false
    for (const idx in elements) {
      const element = elements[idx]
      if (element && element.getBoundingClientRect) {
        const elBoundingBox = element.getBoundingClientRect();
        const elCenter = elBoundingBox.top + (elBoundingBox.height / 2);
        if (elCenter > topMargin) {
          if (idx === '0') {
            // if it's the first element: don't set the anchor (scroll to top of page)
            break;
          }

          const firstIdx = element.dataset[dataAttrName];
          anchorSet = true;
          sessionStorage.setItem(SCROLL_ANCHOR_KEY, JSON.stringify({
            idx: firstIdx,
            top: elBoundingBox.top,
            listId
          }));
          break;
        }
      }
    }

    if (!anchorSet) {
      sessionStorage.removeItem(SCROLL_ANCHOR_KEY)
    }
  })
}