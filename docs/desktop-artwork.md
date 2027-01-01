# Desktop artwork delivery

`desktop-high-res` is the separate enhanced artwork set in `public/showroom/desktop-high-res/{hero,exterior,strip}`. All 104 candidate pairs are retained, with native dimensions recorded in the review inventory. The selected defaults currently use 167 enhanced views and 39 original views after fidelity checks. Exteriors are normally 1672×941 and cutaways 1774×887; these are not 4K sources. Small 480px exterior derivatives serve desktop thumbnails.

`mobile-original` maps to the existing `public/showroom/hero`, `exterior` and `strip` paths. All 312 original files remain byte-for-byte unchanged. There is no duplicate mobile tree. Phones, including landscape/high-DPI phones and iPad desktop identity, retain original URLs. Desktop eligibility additionally requires the wide layout (831px minimum), hover and a fine primary pointer. DPR alone never enables enhanced requests.

The homepage retains three mounted slots and up to seven decoded pairs. Selected hero and exterior images decode concurrently and appear together. Failure of either enhanced layer cancels the other pending layer and loads both originals. Evicted requests cannot install stale imagery. Resizing updates the existing thumbnail controls and bounded artwork window without preloading the whole high-resolution catalog.

Desktop cutaway and exterior layers use complementary clips over one stationary background. Both share the same proportional fitted canvas, divider coordinates and per-vehicle registration. Cars have clearance from the handle and hint; short windows can scroll. Visible Cutaway/Exterior tags were removed while the accessible slider name, keyboard controls, arrows and Drag to compare hint remain.

## Fidelity and registration

`src/desktopArtworkManifest.js` contains the active 103-ID set. `originalViews` selects an exact original hero/exterior URL where a candidate changes the approved appearance. An original exterior also keeps its original strip thumbnail. Six exteriors remain original: raptor, rs3, seal, seltos, sportage and sto. Their high-resolution candidates remain available separately but are not forced into the approved default view.

`desktopAlignment` holds measured `[widthPercent,heightPercent,leftPercent,topPercent]` exterior placement for the selected desktop pair. Whole-pair loading fallback and phones always use `revealAlignment.json`. Original alignment is never altered to accommodate desktop art.

Targeted photographic corrections address the 4Runner, Supra, M2, RS5 and ModelX wheel registration while retaining the approved cars and mechanical content. ModelY uses its previously approved native cutaway master. These are photographic artwork edits, not 3D-model renders. Lighting, reflections and tire microtexture can still vary between two independently supplied views; registration is not a claim of pixel-identical artwork.

Verification covers all 103 selected pairs, original-file hashes, desktop/mobile request isolation, repeated switching, failed-half fallback, resizing, keyboard/touch interaction, visible clearance and representative rendered split positions. Physical iPhone testing is separate from Chrome touch emulation.

## Targeted wheel-pair corrections

Chiron, GX550, BRZ and LS500h use corrected photographic exteriors registered on the cutaway's 2:1 canvas. LS500h also has a localized front-wheel cutaway correction. Desktop assets retain native 1774×887 detail. Phone/tablet exterior and strip derivatives are 640×320 and 240×120; the LS500h phone cutaway is 1280×640. These nine small overrides live under public/showroom/corrections/; all original files remain unchanged. Other vehicles and the eligibility rules are unchanged.

Both halves are clipped at the divider to prevent the underlying transparent tire edges appearing twice. Old atlas previews are skipped for these four cars until their matching pair is decoded; warm switching reuses the existing bounded cache. No additional full-catalog preloads or rendering loops are introduced.
