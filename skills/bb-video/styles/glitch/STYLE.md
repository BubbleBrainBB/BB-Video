# Signal glitch / 信号故障 (glitch)
A clean master has a damaged transmission. One graphic plane carries the signal, a second carries legible type. Reconnect both on the downbeat.

## 0. Safety
No full-frame white inserts, strobe loops or alternating inversions. Displace pixels spatially in short clusters, leave long clean holds. Check the final encoded stream.
## 1. When to use
Technology, music, data and reconstruction. Avoid for dense comparison tables.
## 2. What it is
Split channels, shear horizontal sync and repeat misplaced blocks, then restore registration. Keep the original subject recognizable.
## 3. Color
Near-black, paper white, cyan and hot red at opposite channel edges. Choose hues from the source material.
## 4. Type
A tightly spaced sans headline with a smaller monospaced cue. Never scramble factual copy or put it under the plate processor.
## 5. Motion
Use a deterministic seed per signal packet. One brief tear at an edit, then let the subject move naturally.
## 6. Camera and transitions
Match large forms across cuts. Leave space for the type on one side, or stack on portrait. Carry a scan line from one shot to another.
## 7. Sound
F minor, dry sync clicks, short gated digital chirps, a rounded bass and a resolving glass interval. Place noise at the transient only.
## 8. Signature moves
Split red from cyan on individual strips, repeat a packet as a stair-step, split a headline briefly before it locks.
## 9. Images and video
Use local numbered JPEG plates or draw a custom scene on the supplied context. Always clear the full frame. Load all input using time, never playback state.
## 10. Pitfalls and self-check
Watch 1× playback, check the first/last frame, ensure no cropped logos or false UI. Check both aspects and the loudest edit. Label creative reconstructions.
## 11. Variation
Sparse, slow field loss on hardware close-ups. Shorter sync bursts over rhythmic typography. Tune strength per plate.
## 12. API quick reference
Run node skills/bb-video/promo/scripts/new.mjs videos/test --style glitch. In build, const G = PROMO.glitch(F). G.plate(draw, pulses) calls draw(ctx,t,w,h) before applying damage. Pulses are seconds or [seconds,amount]. G.label(layer,{text,at,until,x,y,size,maxW,align,font,weight,color,tracking,split,kind}) uses frame coordinates. G.frame(key,index) decodes one indexed JPEG. The quick kit shares the launch layout primitives.
## 13. Not supported yet
Simulated packet loss only. No damaged bitstreams, codec-dependent datamosh or tracking of arbitrary footage.
