---
name: shamz-movie-mode
description: Multi-perspective cinematic game edits: N VODs (one per player) lined up on one match timeline and cut like a movie, with $shamz narrating the story, cinematic sound design with ACE music AI soundscapes, and generated animations explaining what gameplay cannot. Use when $shamz sends multiple VODs from a match with friends and wants one movie out of them.
---

<!--
$shamz agent skills — https://github.com/shamz4200/agent-skills
MIT License — Copyright (c) 2026 $shamz
-->

# $shamz movie mode

$shamz movie mode is a $shamz tool, part of the Shamz agent-skills collection at github.com/shamz4200/agent-skills, built for the SHAMZTV workflow.

The full study behind this skill is at `~/workspace/shamz-tv/cinematic-fortnite-study/STUDY.md`, from two videos $shamz picked on 2026-11-28, watched frame by frame at 1fps with no sampling. Read it before your first build. The vision is to turn Kintsugi into the coldest editor online, videos that go viral and rival professional editors.

## The vision (confirmed by $shamz, 2026-11-28 ~17:25 GMT)

He plays a match with his friends, two of them, four of them, however many, depending on the game. Everyone records their own view. He sends all the VODs in, and instead of a video from one person's screen, every view is lined up on the same match timeline and one movie is cut out of it.

The viewer follows the story of the game, the drop, the fights, the endgame, and the angle jumps to whoever's perspective tells that moment best. The same fight seen from the guy pushing and the guy holding back, cut at the story beats.

It is a full movie, not just a cut:

- All the players' views lined up on one timeline, perspective switches at the story beats.
- He narrates the story of the match himself, documentary-style, his voice carrying it over the gameplay.
- Cinematic sound design underneath, with ACE music AI generating unique soundscapes.
- Where the gameplay alone cannot explain a moment, the edit cuts away to a generated animation (Meta video gen tools) that shows it, then back into the game.

Use $shamz movie mode when $shamz sends two or more VODs from one match and asks for a movie-mode edit. Do not start a build until he has sent every player's VOD. The VODs are his own streams and his friends' streams, never another creator's footage. His word overrules the study wherever they conflict.

## The two reference videos

| | Video 1 | Video 2 |
|---|---|---|
| Title | Beating Minecraft But Everything Breaks Instantly | 1000 Players Simulate Civilization: Rich & Poor |
| Channel | Vitjok | ish |
| URL | https://youtu.be/kBcuWqAzlhI | https://youtu.be/ef568d0CrRY |
| Duration | 3974s (66.2 min) | 9240s (154.0 min) |
| Views | 684,471 | 53,163,122 |
| Uploaded | 2026-11-02 | 2025-07-11 |
| Premise | 5 YouTubers must beat Minecraft when every item breaks after one use | 1000 players on 2 islands (one rich, one poor), 10 days |

Measured numbers, summed from the 15 segment logs (1fps, so every cut count is a lower bound and every average shot length is an upper bound):

- Video 1: ~722 shots, ~10.9 cuts/min overall, slowing 12.4 to 8.4 across the video. Longest shot ~122s, Baablu's solo dragon fight, 00:56:20-00:58:22, one unbroken POV. 15 full-screen "You Died!" death screens. Hard cut ~97%+ of all cuts. No slow-mo confirmed. Loudness -11.68 LUFS, TP +0.30, LRA 6.8, hot and compressed.
- Video 2: ~3,824 shots, ~19-31 cuts/min, average shot 1.9-3.2s, bimodal (fast dialogue, slow landscape). Longest shot ~12s, the letterboxed Luminara Bridge (seg2 m123-124). Zero death screens. Hard cut ~95%+ of all cuts. One split-screen in the whole video, band left and Warden right, seg3 m200-201, ~11s. No slow-mo confirmed. Loudness -14.35 LUFS, TP -0.32, LRA 8.2, quieter and more dynamic, documentary-style.

What is common to both is the style. What differs is creator-specific. The rules below are the common part, plus the best devices stolen from each.

## The top 10 style rules

Each rule carries its timestamp evidence from the study. Check the segment logs in `~/workspace/shamz-tv/cinematic-fortnite-study/logs/` before doubting one.

1. **Narration forecasts, gameplay tests.** V1 00:05:52-00:07:39 (bed theory, then diorama, then live death and respawn, then screaming celebration). Script narration as forecasts, not recaps. The narration states the problem, the theory, the stakes BEFORE the footage tests it. Never narration explaining after the fact.
2. **One angle per beat; a second angle must earn its place.** V1 00:04:20-31 (lava, the video's only same-moment replay); V2 never replays. Cut to whoever is doing the thing. Having many cameras does not mean showing every moment many times.
3. **Orientation is a system, not a device.** V1 00:02:57-59 (cast name cards) plus POV icon plus nametags plus voice naming; V2 00:01:21-28 (DAY 1 card plus corner counters) plus maps plus caption colour. Back up the main device with three others. If one device fails, the viewer still knows where they are and who is who.
4. **The map is the movie's main character.** V2 00:24:20-26 (migration map, pins sliding), 01:40:41-46 (animated fleets), 01:56:20+ (pins vanishing as nations abandon a leader). A Fortnite map with moving player dots does the same work: rotations, third-parties, zone collapses drawn as animation, not filmed.
5. **Caption every line in a per-player colour, and lock the code before the edit.** V2 throughout (white, yellow, green, word by word, bottom-centre). This is the cheapest orientation device in either video. The code slips when it is not locked (V2 seg2 and seg6b break it), so lock one colour per player or per team before the edit and check it shot by shot.
6. **Cut rate follows the work, not a fixed tempo.** V1 12.4 cuts/min (opening) down to 8.4/min (climax); longest hold 122s (00:56:20-00:58:22). Exploration chops, grinding holds, loneliness holds longest. Never cut on a metronome.
7. **Inserts do jobs gameplay cannot, and they cluster at emotional beats.** V1 00:05:25-34 (portal-maths diorama, "990 cobblestone" as a wall); V1 00:50:30-34 (ghost memorial); V2 00:21:46-22:22 ("NATIONS NEEDED" checklist filling in). One reusable set, props swapped. Fights are raw gameplay; inserts are for meaning.
8. **A death or quit is a UI event plus a beat of silence.** V1 00:32:52-59 (Boosfer: menu plus 1s black plus chat line); V2 01:35:56+ (chat plus greyed map pin, no body). Never a cinematic exit. For Fortnite: the elimination feed plus a greyed pin on the map plus a beat of held wide.
9. **Chapter breaks land when the thread closes; the card is a scoreboard.** V2 01:46:37 (DAY 9 card, counters 350 to 335 and 431 to 417 ticking in 2s) plus an 80s recap before new action. For a match: a phase card (for example "STORM 3") with the alive-count ticking underneath, landing when the story thread closes, not on the clock.
10. **The players own the climaxes; the narrator goes silent inside scenes.** V2 01:56:20-01:58:40 (140s negotiation, no narrator, faces plus captions); V2 01:07:40-01:10:59 (about 5 min trial, no narrator, portraits plus captions); V1 00:30:00-19 (bittersweet montage, 13s no dialogue, then narration names it). Set the beat up, hand it to the players, sum it up after.

## Multi-POV grammar

- **Switch triggers, ranked:** (1) location or beat change, most switches; (2) who is DOING the thing; (3) conversation, a 2-3s chop for back-and-forth, a long speaker hold for a monologue; (4) same-moment replay, almost never (V1 once in 66 minutes, V2 never).
- **Cut to the speaker; cut to the listener for the reaction.** The listener's face carries as much weight as the speaker's. In V2, Benji's face carries Saps's "sentenced to death" and Cynika's carries "for a crime". Never replay a moment from a second angle unless it changes the meaning, and then show it as a re-read (old footage, new narration), not a replay. V2 retells stories with different footage and re-reads old footage with new narration (the Day 8 denial replayed inside the negotiation as proof of a contradiction). The same moment shown twice lands harder the second time because the viewer already knows the images.
- **When one player is isolated, cut to the teammates watching.** Their waiting is the scene. During Baablu's solo dragon fight the edit alternates Baablu with Wolfeei and Vitjok every 15-20s, and the watchers' holds are LONGER (17s of two players standing at an empty portal versus 3s of fight). The emotion is carried by the people who can only watch.
- **When the group wins, the camera pulls out.** The win belongs to the group shot, not to any one player's eyes. V1's second dragon attempt opens in spectator wide and the kill is an aerial top-down starburst.
- **Re-anchor after every thread change.** A map, a wide, or a name card within seconds (V2). Never switch thread without one.
- **The villain without their VOD.** Named in every scene, on screen only as a face insert (V2's Flux). An enemy squad is built the same way: other players talking about them, plus one face insert, plus the kill feed. You do not need the enemy's VOD.
- **Two camera models, pick per scene.** V1 is first-person, about 70% POV early, oriented by POV icon plus skin and hand plus nametags plus name labels plus voice. V2 is a free spectator camera following a SUBJECT, almost no first-person POV at all (zero in the entire 780s climax and Epilogue), oriented by nametags plus held faces (1-4s per speaker) plus place labels plus maps with face pins plus chat box plus death-toll counters. For movie mode, a free spectator camera plus a named face per line plus a map pin per move is a complete orientation system without ever cutting to a player's eyes. Use first-person for the grind and the solo hold; use the spectator camera for the group, the fight, and the win.
- **Letterbox is a selective grammar, not a look.** V2 letterboxes wides, establishing shots and landscapes (~2.35:1 inside the 16:9 frame) and keeps dialogue close-ups full 16:9, switching inside the same scene. The bars mark "this is a cinematic beat". Dialogue never gets bars. V1 never letterboxes. Use letterbox only on the cinematic beats.
- **The POV tour.** When big news lands, a fast tour of every teammate's reaction, each labelled by their HUD name. V2 seg6a 02:13:36-02:14:24, about 48s, about 11 different players' first-person POVs as the news of Flux's trap spreads. A montage of reactions, not a POV switch for action.
- **The final fight model.** A DM-arranged 1v1 at a venue, with the arrangement itself shown as evidence. V2's duel: DM "/msg Fluixon", whisper acceptance, chat poster "SAPS V FLUX AT COLOSSEUM", teleport-in, 20s silent stare-down, kill on a 1s black blink plus the kill feed held 4s plus applause. Dialogue first, stare-down, then the fight. The edit shows the setup, it does not hide it.
- **The "sent footage" insert.** Another player's recording, labelled, UI kept, narrator introduces it as sent evidence. V2 seg2 m125, about 15s, screen recording with the video-player timeline scrubber left visible. Do not hide that it is another player's recording. Label it, keep its UI, let the narrator introduce it.
- **The trial cut.** A long dialogue scene holds a room for about 5 minutes when every speaker gets a portrait, every charge gets a victim's face, and the camera holds the accused's face through the damning evidence. V2 seg3 01:07:40-01:10:59. The verdict lands on the judge's face, the empty seat is held.
- **The negotiation cut.** Shot and reverse-shot faces every 2-3s, the offer captioned over the LISTENER's face, the moral framing sitting on one face for 5s. V2 seg5b 01:56:20-01:58:40. Caption a line over the person it is AIMED at, not the person saying it.

## N-VOD alignment

Neither reference had $shamz's problem, multiple recordings of the SAME match, and neither solves it directly. The method below is built from their devices, not copied from them.

- **Sync anchors, in order of reliability:** (1) match start, the drop or bus launch, visible in every VOD at the same game moment; (2) zone phases, storm circle timers are identical across VODs and are on screen; (3) kill feed or elimination feed, the same kill appears in every VOD's feed at the same game time; (4) voice callouts, a callout heard in two VODs at the same moment pins the offset; (5) on-screen timers, match clock, storm countdown. Cross-check at least two anchors per VOD. A single anchor can drift (VODs start at different times, streams pause).
- **One timeline, one story.** The match arc is the spine: drop, loot, rotations, fights, endgame. Every VOD is cut to that spine, not to its own stream timeline. When players split across the map, keep one timeline by cutting between them at story beats (V1's rule: cut to whoever is DOING the thing) and re-anchoring with a map after every split (V2's rule: never switch thread without a map, a wide, or a name card within seconds).
- **Orientation when the POV jumps.** Use V1's stack AND V2's stack together: a persistent per-player bug (colour plus face plus name, top-left, locked before the edit and checked shot by shot, V2 shows what happens when the colour code slips), nametags, large name labels at cast intro and at first appearance after a break, per-player caption colour (V2's cheapest orientation device, it works on every shot), and a Fortnite map with moving player dots and pins after every rotation or split (V2's animated map, applied to the real game map). No per-player colour grade (neither reference uses one).
- **A second angle earns its place only when it changes the MEANING of the beat.** The push AND the hold, the snipe AND the victim's reaction. Then show it as a re-read (old footage, new narration, new meaning), not as a replay. Never show the same fight from every angle.
- **A player leaving or dying.** A UI event plus a beat of silence, not a cinematic exit (V1: menu plus black frame plus chat line; V2: chat plus kill feed plus greyed map pin, no body). For Fortnite: the elimination feed plus a greyed pin on the map plus a beat of held wide. A player who leaves mid-match gets the ghost treatment if the story earns it (V1's ghost memorial 00:50:30-34, put them back in the frame, visibly absent, for a teammate who carried the early game and is gone for the endgame).
- **The objective counter can go DOWN.** V1's top-right counter (blaze-rod icon "N/7", then ender-eye "N/14") drops 7+ to 6/7 when Vitjok dies carrying rods (00:36:36), so the viewer feels a death as a number going backwards. For Fortnite: eliminations, or storm phases survived. It retires when its objective is done.
- **The session timer.** V1 00:45:34-42, a red card with white "7:21:57" ticking in real time. It makes the session length, the real reason people quit, visible as a clock. Use it when the match runs long enough that time itself is the pressure.

## Movie structure for a match

Mapped from both videos' structures onto a Fortnite match.

- **Cold open, first 60-90s.** Show the end first: the final fight, the win (or the loss), the best clip. Then the premise and the stakes in one breath, and the question the match will answer. V2's hook: trailer plus premise plus "pick a side". V1's hook: the rule plus the goal. For a match: the drop plan plus the win condition plus the question ("do we hold the high ground or third-party?").
- **Act 1, drop and loot (setup).** The rule-discovery chain (V1): each loot and rotation decision is a small problem, test, result loop, each about 1-2 min, each ending in a worse realisation. Cast introduction by face plus name label (both videos). The map establishes where everyone is.
- **Act 2, rotations and first fights (rising action).** The pace follows the work (V1): exploration chops, grinding holds. First fight is the first real payoff. The objective counter appears here and is allowed to go down.
- **Act 3, mid-game split and attrition (the middle).** Players split, parallel action, the edit chops only for parallel action (V1's Enderman-hunt rule). The slow middle is the point (V2): long holds, wide shots, near-silence for the lonely beats. A loss here (a teammate downed, a bad rotation) is shown as a UI event plus silence, then the rebuild.
- **Climax, endgame.** V1's lesson: the video FAILS its climax, then wins it, and the failure is the real climax. If the first endgame attempt fails, that failure gets the time, not the win. The solo attempt is held in one POV (the 122s rule, duration IS the point). The win, when it comes, is shown in third-person or wide, not first-person. The camera pulls out when the group wins.
- **Ending.** No end card (V1). The outro is spoken over gameplay; the final frame is the team together. The ask is designed mid-video, not at the end. V2 ends the same way: the last gameplay image is Saps at Flux's grave ("Goodbye, friend.", 4s hold), then title card plus credits over a starry sky with the rocket still climbing, ending mid-scroll. The payoff is not the battle, it is the duel (personal, 1v1, dialogue first) and then the grave (the victor mourning the villain as a friend). The battle is the spectacle; the duel is the story; the grave is the meaning.
- **Chapter breaks.** V2's DAY cards, adapted: a phase card (for example "STORM 3") with the alive-count ticking underneath, landing when the story thread closes (not on the clock), followed by a brief recap before new action. A comic beat precedes each tragedy; a beauty shot closes each act.
- **Tension shape (both videos).** Discovery (fun), forecast of difficulty (dread), payoff (triumph), wipe (defeat), regroup (hope), doorstep (suspense). Never let a beat sit: every payoff is followed within about 1 minute by a new problem. After every dark beat, a joke within about 60s (V1: subscribe joke, bread argument, chat-spam wall; V2: bakery, ocean-water seller, ballad).
- **The sunset is a day boundary.** Both videos use sunset and sunrise wides to close acts and mark time passing.

## Narration

- **Recorded AFTER the match, scripted from the aligned timeline.** Both references are retrospective: Vitjok forecasts from after the session knowing who quits; ish narrates in past tense with knowledge no live player has. $shamz narrates the same way, after the match, with full knowledge of the outcome.
- **Narration as forecasts, not recaps (V1's rule).** The narration states the problem, the theory, the stakes BEFORE the footage tests it (the drop plan, then the drop; the rotation call, then the rotation; "we should hold high ground", then the fight that tests it). The "Right?" ironic hook: narration promises ease right before the hard part.
- **Narration never overlaps live voice.** It speaks in the gaps between voice-chat bursts; every story beat is timed to a narration line. Voice chat is the evidence; narration is the verdict. The handoff is the rhythm: narrator sets up, live voice plays the scene, narrator sums up (V2).
- **Narration pulls the camera out of first-person (V1's cleanest camera rule).** Every narration block lands on third-person, beauty, map, or wide shots; every voice-chat stretch stays in first-person. When $shamz narrates, the picture should not be his POV. It should be the wide, the map, the replay, the portrait.
- **ish is the closer model for the narration role.** Vitjok is a player-narrator (first person, in the cut). ish is a documentarian: third person, past tense, outside the game, and he also appears in-game as an interviewer (ish13c) who walks up to players and interviews them in-world. $shamz's equivalent: his own POV walking up to a teammate mid-match, or a post-match interview line recorded over the VOD. The narrator's presence in the match is what makes the interviews feel live rather than retrospective. The host's live voice (in-scene, questioning) and retrospective voice (over maps and wides) are the same person in two modes, distinguished by caption colour plus presence, not by a different voice.
- **The narrator vanishes for the climax and returns for the meaning.** ish speaks only about 8 times in 13 minutes of climax plus Epilogue, all retrospective over aftermath and maps. The roughly 9 minutes of battle, duel, trial and wedding have NO narration, carried by live voices plus word-by-word captions plus music plus chat plus kill feeds. The narrator never speaks DURING a fight; he speaks AFTER it, over the aftermath. His closing thesis, over an unresolved thread: "It's a big world, so it's not a surprise that many stories like these may just never end. I think there's some beauty in that." (02:31:15-22).
- **How to tell narrator from player (V2's test).** Grammar: narrator is third person plus past tense, player is first person plus present tense. Framing: narrator plays over free-cam, aerial, or map footage with no speaker on screen; player voice plays over a close-up or two-shot of the speaker, with a burned-in caption in their colour. Knowledge: the narrator knows the future and other people's motives; players only know their own situation.

## Generated animation cutaways

- **What the references use instead of generated animation.** V1 uses the diorama (one reusable set, props swapped) for rules and numbers. V2 uses animated maps and checklists for geography and politics. Neither uses generated animation. The cutaway slot in movie mode is therefore NEW, and the references constrain it tightly.
- **What moments earn a generated animation (from the references' insert logic):** (a) a RULE or NUMBER that gameplay cannot show cleanly (V1's diorama jobs, for example "why this rotation works", "the storm maths", "what the loot split costs"); (b) a MENTAL STATE (V1's fading silhouette, red hellscape, for example a player tilting, the pressure of a 1v3); (c) TIME compression (V1's timelapse, V2's migration map, for example a whole rotation drawn as a moving diagram); (d) an ABSENT player (V1's ghost, for example a downed teammate's perspective shown as a ghost over the fight); (e) a PLAN (V2's animated map, for example the rotation drawn as dotted lines before it happens).
- **How it is introduced and exited.** Hard cut in and out (both videos' rule for every insert). No dissolve, no wipe. The insert lands on a narration forecast and cuts back to gameplay for the test (V1's diorama rule).
- **Length and style.** 4-10s (V1's dioramas run 4-10s; V2's map animations 4-7s). ONE reusable visual set with swapped props (V1's diorama is one floating island, five times, not five bespoke scenes). The set must stay in the same cinematic world as the gameplay: same palette as the match (V1's grade rule, the grade lives in the inserts, and the inserts' palette is the video's own: red is danger, gold is hope, haze is past, blur is not-yet-found). Every font must match its own background (the standing background-match rule from the AMV work): text drawn from the frame's own palette and lighting, never a borrowed colour. No plain white, no flat pasted-on colour.
- **Sound bridges across.** The narration carries over the insert (V1's dioramas always land on a narration forecast); the music bed does not drop out (V2's black gaps keep the audio running while the screen is black). The insert is a visual breath, not a silence.
- **LABELLING RULE (from V2's Benji caution).** Any reconstruction must be LABELLED on screen (the way Day 4 footage is labelled with its day and source). A generated animation that restages a moment the VODs did not capture must say so, or the audience cannot tell fact from staging. The Benji sequence (chat report, then an unlabelled reconstruction 50s later, seg5a m330-332) is the cautionary example. The video's own description admits some moments were "modified, reshot, or entirely fabricated"; this is the strongest candidate, and it is never marked. Do not repeat that.
- **Who generates them.** Meta video gen tools, per $shamz's order (back in use on this machine as of 26 Nov 2026). Generated at the moments above, in the one reusable set, scripted from the aligned timeline alongside the narration, not as an afterthought.
- **What the inserts do that gameplay cannot (both videos).** (a) show a rule cleanly; (b) show a number; (c) compress time; (d) show a feeling (red is dread, gold is hope, haze is past, blur is not-yet-found); (e) introduce people; (f) show a mental state (wearing down is a fading silhouette; quitting is walking off a block); (g) mark time. The inserts cluster at EMOTIONAL beats (about 85s in V1 seg3a, about 11%, in four clusters); the fights themselves are raw POV.

## Sound design

- **Target mix: V2's numbers.** -14 LUFS, LRA 8.2, room for dynamics, so narration sits clearly on top and loud moments actually hit. V1 is hot and compressed (-11.68 LUFS, LRA 6.8) and the bed stays loud under voice. Do not copy V1's mix.
- **Voice hierarchy.** Narration on top, live voice chat second, game audio third, music bed fourth. The bed must never overpower the voice (standing bed-under-voice rule). When narration speaks, live chat quiets; when live chat erupts, narration stops (both videos). The two never overlap.
- **Music.** Both videos run a near-continuous bed (V1: 69 [music] markers in 16m39s; V2: markers throughout with genuine gaps where the music stops, and the gaps are the point: the mourning montage has no music marker, and the silence does the work). V2's music marks scene changes and elegies, NOT action: the trial, Warden kills and chase play under dialogue, with music entering at their edges.
- **ACE soundscapes go here:** (a) the bed under narration, a unique soundscape per match, not a licensed track, so the video's sound is its own; (b) the silence-before-the-fight, ACE generates the sparse, near-silent ambience that makes the fight hit (both videos' contrast rule: quiet-before-loud, sparse-before-dense); (c) the emotional inserts, the diorama, ghost, and map moments get their own soundscape (V1's red hellscape and void sequence are carried by sound as much as image); (d) the chapter cards and phase transitions, a short sting or soundscape that marks the act change the way V2's DAY cards are marked. ACE does NOT replace the game's own audio (gunfire, footsteps, storm) or the players' voices. It replaces the licensed or playlist music bed and adds the designed ambience layer.
- **$shamz tracks as snippet beds (standing, $shamz 2026-11-30 ~23:22 GMT).** Parts of his own tracks may be used as small snippets where they fit the scene — a few seconds of a hook, a drop, a vocal line under a fight, a chase or a beauty shot. Not whole songs, not a full soundtrack of one track. Snippets placed where the energy matches the moment. His tracks sit alongside ACE, not instead of it.
- **Silence and near-silence.** Both videos use it deliberately: V1's 1s black frame after Boosfer's quit, the 13s of no dialogue in the bittersweet montage, the void sequence with almost no gameplay; V2's held black gaps (audio continues over them), the mourning montage with no music marker, Saps as a speck in silence. For movie mode: a downed teammate, a lost fight, a quiet rotation, these get held wides and near-silence, not music. The loudest moments are earned by the quiet ones before them. The cheapest, most reliable act break in the whole study is a held black gap on a narrator's reversal line: no graphic, no music sting, just black plus one line (V2 seg6a 02:13:19-23, 5s black on "Or so he thought", with a matching notch in the waveform).
- **Voice-chat handling.** Live chat is the evidence layer: overlapping, reactive, present-tense, constantly naming each other (V1's orientation-by-voice). Keep it unedited inside scenes (V2's 140s negotiation has no narrator at all). Caption every line in a per-player colour (V2) so the viewer always knows who is speaking even when the camera is on the listener.
- **Kill feed as the death scene.** V2 delivers deaths as text (chat plus kill feed plus blown-up caption) with the crowd's typed shock as the reaction shot. For Fortnite: the elimination feed is the death scene. Hold on it instead of cutting away, and let the teammates' live reaction (in voice) play over it.
- **SFX.** Standing rules apply: SFX only on visible movement; pitch-variation on repeats; composite SFX for fight moments; reverb matched to the scene's space. The study could not hear either video's SFX, so no SFX inventory is claimed from the study (see Honest limits).

## Workflow end to end

1. **Intake.** N VODs arrive, one per player, own streams only. Every VOD is checked: same match, full length, game audio and voice chat present. A VOD that starts late or has no game audio is flagged at intake, not discovered in the edit.
2. **Sync.** Line the VODs up on the sync anchors (match start, zone phases, kill feed, voice callouts, on-screen timers), cross-checking at least two anchors per VOD. Write the offsets into the build state file. One timeline, one story.
3. **Aligned timeline.** Cut every VOD to the match spine: drop, loot, rotations, fights, endgame. Mark the story beats on the timeline before any cutting.
4. **Story beats.** Beat list first (beat, who is in frame, whose angle tells it best, what the narration forecasts), then the edit. No edit before $shamz passes the beat list when he asked to see it first. The beat list is where the perspective switches are decided, not in the timeline.
5. **Narration script.** Voiced with $shamz's cloned voice (Chatterbox) — he does not record it himself (his correction 2026-11-30: "you have my voice cloned you sort out the narration"). Scripted from the aligned timeline. Forecasts, not recaps. Every story beat timed to a narration line. Narration blocks are placed in the gaps between voice-chat bursts, never over live voice.
6. **Edit.** Cut on the grammar above: one angle per beat, cut to the speaker, cut to the listener for the reaction, re-anchor after every thread change, hard cut default, cut rate follows the work, long holds for the lonely beats, letterbox only on cinematic beats.
7. **Generated animations.** Scripted from the aligned timeline alongside the narration, in the one reusable set, at the five moments that earn one (rule or number, mental state, time compression, absent player, plan). Every reconstruction labelled on screen.
8. **Mix.** Target -14 LUFS, LRA 8.2. Voice hierarchy enforced. ACE soundscapes in their four slots. Deliberate silence at deaths and quiet moments. Loudness gate before delivery.
9. **QC.** Watch the whole file with the beat list in hand. Check every perspective switch for orientation (bug, nametag, caption colour, map re-anchor). Check every caption colour against the locked code shot by shot. Check every generated animation for its on-screen label. Check the kill feed holds. No gate claimed passed without file evidence.
10. **Exact-file approval.** Nothing posts without $shamz's approval of the exact file (SHA256-bound). Silence is never approval. A QC FAIL blocks publish.

## Steal these

From Video 2, things Video 1 never does:

- The map as an argument (animated pins, routes, swords, vanishing faces). Ranked by value: animating a change of state, showing information moving, who-is-where, geography.
- The checklist that fills in (a quest log the viewer can track).
- The "sent footage" insert (another player's recording, labelled, UI kept).
- The day-stamped flashback system with provenance bugs (DAY N plus source name). Old footage is EVIDENCE, and the edit labels its provenance. The narrator earns trust by showing sources AND their limits.
- The re-read (old footage, new narration, new meaning) instead of the replay.
- The greyed-out map pin as a casualty list.
- The narrator as in-world interviewer.
- The chapter turn carried by landscape plus silence plus data (20s boat hold, 10s sunset, 1s black, DAY title with counters ticking down).

From Video 1, things Video 2 never does:

- The diorama (one reusable set, props swapped, rules and numbers made visible).
- The ghost memorial (a gone player put back in the frame, visibly absent).
- The objective counter that can go DOWN (a death felt as a number falling).
- The 122s unbroken solo POV (duration IS the point, loneliness by holding, not cutting).
- Cutting to the teammates WATCHING (their waiting is the scene).
- The session timer (real elapsed time as a ticking clock, the real reason people quit).
- The bittersweet montage (hazy tableau, portraits, silence, narration names it).
- Death screens as punctuation (the game's own UI delivering failure).

## Honest limits

These are limits, not rules. Do not build on them until they are resolved by a real watch with audio or a frame-rate check.

- **Music genre, tempo, mood, and SFX detail in both videos.** The studying agents cannot hear audio. All sound claims rest on transcript [music], [laughter], [singing], and [applause] markers plus whole-video waveforms. Music genre, tempo, and mood per section, SFX inventory (whooshes, impacts, risers, footsteps, gunfire treatment), whether the bed ducks under voice, and whether the mourning and low passages are silent, ambient, or low music are all marked "needs a listen" in the segment logs. A real watch with audio is needed before any of those become rules.
- **Sub-second cuts.** All counts are at 1fps resolution; sub-second cuts are invisible, so every cut count is a lower bound and every average shot length is an upper bound. The 122s Baablu hold, the 12s bridge, and the "no slow-mo" claims all carry this caveat. A frame-rate check would be needed to confirm no sub-second cuts inside the long holds and to settle the two possible slow-mo moments (V1 dragon starburst m197; V2 m366 falling).
- **Exact caption-colour rule in Video 2.** The per-island reading (white is host, yellow is Island 1, green is Island 2) is contradicted by white player lines and per-scene colour swaps across segments. Seg3 supports island-based across every captioned beat; seg6b breaks every simple rule (Barbie green, Oppenheimer white, Spoo yellow). The two readings that survive are island-based and per-speaker with white for unaffiliated or live-reaction lines. A cross-segment colour audit is still owed. Until then the rule is "a tendency, not a code". The lesson stands: lock one colour per player (or per team) before the edit and check it shot by shot.
- **Whether the V2 negotiation was re-staged.** Its shot and reverse-shot cutting implies multi-camera coverage Minecraft does not have; the "cameras" must be spectator replays. Whether it was re-staged for the cameras or cut from a single spectator recording re-watched from different angles cannot be settled at 1fps, and the video's description admits some moments were fabricated.
- **Whether the Benji ledge and fall sequence is genuine or a reconstruction.** Flashback grade plus timing plus the description's fabrication admission all point to reconstruction, but there is no on-screen label and no way to prove it at 1fps.
- **What the heart counters count.** Population per island is the best guess; the video never states it, and the fast tick-down looks like an animation, not a count. Full run: 500/500, 453/496, 428/493, 426/491, 416/484, 392/468, 382/453, 382 to 370 and 453 to 442 (Day 7), 381/442, 350/431, 350 to 335 and 431 to 417 (Day 9), 335/417 to 319/402 (Day 10), 319/402 to 129/191 (Epilogue).
- **Player-name mappings.** Auto-captions garble names in both videos (2-4 spellings per person in V2). Nametags are the reliable source; transcript spellings are not verified identities. V1's mapping is CLOSED (5 players, VTT colours 1:1).
- **Transcript and frame sync in Video 2.** Auto-caption timestamps run up to 20-60s ahead of the matching captioned frames. Caption TEXT is the reliable anchor, not transcript time.
- **Single-frame oddities unresolved at 320px.** The 1s red and pale-yellow frames (V2 seg2 m098/m099), the diamond wipe (m097), the "FIX" sign, chicken close-up, glass box, pool crowd, seg6b's m432 glitch frames, the black rectangle over "Knight_Arcturus" (m453), seg3's "BANK" signs, rainbow pillar, and ELYSIUM versus Allesium label discrepancy. Each needs a full-frame check and, for the flash frames, a listen.
- **The POV-icon contradiction in Video 1** (f002802: Baablu icon plus white/Vitjok hand). Unresolved; hand colour is the safer key.
- **The red-card text in Video 1 (00:00:02-17).** Unreadable at 320px; needs a higher-res frame.

## Standing rules

- **LEARN IT EXACTLY, NO SHORTCUTS ($shamz 2026-11-28 ~16:34 GMT).** "You are not allowed to skip anything if I tell you I want something recreated or a style learned you must learn it exactly and stop taking shortcuts if you need to learn new skill or tools let me know but don't be lazy." When he orders a recreation or a style learned, learn it EXACTLY. No part skipped, no feature left out, no shortcut. If learning it properly needs a new skill or tool, tell him and learn it. Verified by checking the built file against the reference, feature by feature, before presenting.
- **Never reuse stills or footage angles without purpose.** One unique angle per beat. A second angle must earn its place by changing the meaning of the beat. Never show the same fight from every angle.
- **$shamz picks the music and footage direction.** He names the game, the players, and the match. Never pick the match yourself.
- **His word overrules the study.** Where a study rule and his call conflict, his call wins, and the skill is updated to record the overrule.
- **Nothing posts without his exact-file approval.** Approval binds to that file's SHA256. Silence is never approval. A QC FAIL blocks publish.
- **Own streams only.** The VODs are his and his friends' own recordings. Never lift another creator's footage. Where a remake or a borrowed clip is involved, the four-question copyright check is the hard gate for YouTube.

## GATES (standing, $shamz 2026-11-30 ~22:50 GMT — put in place after the EP11 test 1 failure)

Test 1 was built, passed technical QC, and $shamz rejected it as boring with no real action, no narration and no movie music. The 11 narration blocks were scripted but never recorded, no ACE bed was ever generated, and the cut was ~7% action over 15.5 minutes. The QC checked technicals, not whether it felt like a movie. These gates are mechanical, in code, and they cannot be narrowed or skipped. A plan or file that fails a gate does not get built or shown to $shamz, no matter what a paragraph in this skill says.

- **check-movie-plan.py** (`~/workspace/shamz-tv/movie-mode/check-movie-plan.py`) runs on `edit-plan.json` BEFORE any edit starts, and again before the final file is presented. It exits 1 unless all of these hold: total runtime 900-1500s (15-25 min); action beats cover >= 25% of the runtime (kind=A, or keyword-classified from the note); longest run of non-action segments with no RECORDED narration <= 120s (an N-marker in a note does NOT count unless its audio file exists); every N-marker has a recorded audio file in `narration/`; a music bed exists in the work dir (bed.wav / ace-bed.wav / music-bed.wav), non-empty, duration >= 50% of the movie; the plan carries an `excludes` list of mistake/fall windows and no vod segment overlaps one; segments in order, vod windows never self-overlap, total matches target within 0.5s. Proof: it FAILS test 1's plan with 16 violations (action 7.0%, all 11 narration files missing, 781s quiet run, no bed, no excludes list) and caught a repeat the QC missed (s40's window sits entirely inside s32's window, the same 11.6s shown twice).
- **check-movie-qc.py** (`~/workspace/shamz-tv/movie-mode/check-movie-qc.py`) runs on the built final file BEFORE it is shown to $shamz. It exits 1 unless: duration matches the plan within 0.5s; loudness -14 LUFS +/-1, TP <= -1; zero audio gaps > 0.03s; every card segment has audible bed (mean volume above -50 dBFS — a silent card proves the bed was never mixed in); no narration slot is silent in its first 10s; every narration audio file exists, is non-empty, and the build log contains a mix step referencing it; blackdetect finds only the planned blacks; and the plan the file was built from passes the action-share check.
- **A file missing narration or bed is never presented as the movie.** If $shamz explicitly orders a silent test, the file is named a silent rough cut and the missing pieces are stated up front, never discovered by him on the watch.
- **A QC note must never contain both a PASS and a caveat that contradicts it.** If a caveat exists, the verdict is FAIL. Technical QC passing is not a movie pass.
- **The build script must refuse to produce a final** unless the narration and bed files exist at mix time. The mix manifest (narration files + SHAs + the ffmpeg command) is written into the work dir and checked by the QC gate.
- **MUSIC BEDS ARE KINTSUGI'S CALL (standing, $shamz 2026-11-30 ~22:58 GMT).** He delegates bed decisions entirely: scenes that already have music keep it; additional bed is added where it fits, made with the music tools (ACE). No bed decision needs him. "You don't need anything from me" — the cut is end to end: hunt, beat list, narration (cloned voice), beds, build, QC gates, then the finished file is presented for his exact-file approval. Nothing else is asked of him before that. TRACK SNIPPETS (2026-11-30 ~23:22 GMT): parts of his own tracks may be used as small snippets where they fit the scene — a hook or a drop under a fight, a chase or a beauty shot. Not whole songs.
- **TITLE CARD STANDARD (standing, $shamz 2026-11-30 ~23:18 GMT, corrected ~23:19 GMT).** The title cards I made were shit. Every title card from now on must be aesthetically pleasing to look at: a full illustrated scene, huge bold title with the scene baked into the lettering, dark checklist panel with green ticks, mint-green subtitle line naming the place. References at `~/workspace/shamz-tv/movie-mode/title-card-references/` (ref-01 Lucia, ref-02 Jason, ref-03 $shamz, all THE JOB golf course), read-only. Every title card is UNIQUE — the references are never copy-pasted constantly. NOT the same layout: only the same AESTHETIC carries over. Each card gets its own layout, its own composition, its own scene. A card that does not look like the references does not ship.

## ACE MUSIC ACCESS ROUTE (standing, $shamz 2026-11-30)

ACE Music AI is the bed source. There is no connector, skill, CLI or API key. The route is a browser task only.

- Site: acemusic.ai, ACE-Step v1.5 front end. Signed in with Google as veryvibrantvibrations888@gmail.com (saved Google sign-in in the browser profile). Never send a Secure Vault card for this.
- ACE-Step v1.5 generations are UNLIMITED, 0 credits. The 20/day credit limit does not apply to v1.5.
- Download MP3, never AAC.
- Use the cloud browser, Environment 1. The browser task generates the bed, downloads the MP3, and the file lands in the work dir.

## EP12 LESSONS — AUDIO AND CUT RULES (standing, $shamz 2026-12-01, from the GTA EP12 movie)

Every one of these is a mistake actually made on EP12, fixed in the build, and recorded as a rule so it never recurs. They are part of this skill, not just notes in a file.

- **NEVER RE-SEND A CHANGED FILE UNDER THE SAME NAME.** When a video or any file is rebuilt or changed, it is ALWAYS sent under a FRESH, DISTINCT filename (a version suffix, date, or distinguishing tag). Never attach a changed file at the same path and filename as a previous send. The chat client caches by path, so re-sending the same name serves the old version and he hears and sees nothing change.
- **AUDIO MUST STAY IN SYNC WITH THE PICTURE.** When joining clips, COPY the video but RE-ENCODE the audio (`-c:v copy -c:a aac`), so the audio is decoded cleanly and re-timed to the picture. Stream-copy joins preserve each segment's AAC priming and let the scene audio drift ~1s behind the video. Before any file is presented, verify the sync: the audio and video stream start times must match within a few milliseconds, and a spot-check of a sharp sound against its picture must land together.
- **NO BUZZ, CLICK OR DELAY AT A CUT.** A cut from a card (or any silent stretch) into gameplay must continue straight into the picture and sound, with no gap, no buzz, no click. The same stream-copy join causes it. The same fix applies (re-encode the audio on the join). Before any file is presented, listen to / measure the audio across at least the first card-to-gameplay cut and one chapter-card cut.
- **NEVER SHIP AUDIO THAT CLIPS.** A file whose true peak is above -1 dBTP, or whose samples hit 0.0 dBFS, is broken and is never presented. Use `loudnorm` in static-gain mode (`linear=true`) with TP=-3, and verify the BUILT file (not just the intermediate) with a direct loudnorm measurement: integrated loudness must be -14 +/-1 LUFS AND true peak must be <= -1 dBTP AND sample peak must be below 0.0 dBFS. If any one of those fails, the file is rebuilt, not presented. A loudness number alone never proves the audio is clean.
- **SEND THE FILE WHILE THE CHECKS RUN.** Once a build exists, send it to him under a fresh name immediately and let the gates run in parallel while he watches. Never hold the file back until the checks finish. Report what the checks find after he has the file, and fix anything they (or he) catch in the next rebuild, again under a fresh name.
- **THE ENDING MUST HAVE ACTION.** A movie must not end on minutes of driving, walking or recovery with no action. When building a movie, check the action distribution across the runtime BEFORE presenting — the last third must carry its share of action, and no single act may be more than ~90s of pure non-action at the end. If the source VOD has no action late on, the ending is cut short so the movie ends soon after the last action, not minutes after it.
- **TITLE CARDS ARE 4 SECONDS, MUSIC FADES IN AND OUT, BED STAYS QUIET.** Title and chapter cards are 4 seconds each, never 8. The music bed fades IN over the first 2 seconds of the movie and fades OUT over its last 4 seconds — never starts or stops abruptly. The bed under cards is much quieter than under gameplay (the bed is the ONLY audio under a card, so the same level reads louder there). The bed is mixed in AFTER the loudness step, because the loudness step's dynamic gain undoes bed cuts made before it. Verify the fade-in, the fade-out and the card-vs-scene levels on the built file before presenting.
- **NEVER PRESENT A FILE WITH UNPLANNED BLACK SCREENS FROM THE SOURCE FOOTAGE.** The game's own fade-to-black transitions (a fade-in after a death screen, a mid-scene fade) read as dead black screens in the movie and fail the QC gate. Before presenting, check the built file for unplanned black stretches and either trim the source beat to start/end past the fade or flag it to $shamz.
- **NO WASTED SCREENS — A BEAT MUST END WITH A SAFETY MARGIN BEFORE THE DEATH.** The movie must look like he never dies. When a beat sits next to a WASTED screen (or elimination/death screen), end the beat at least 2 seconds BEFORE the death starts and start the next beat at least 2 seconds AFTER the death screen fully ends. Ending a beat exactly where the death starts leaves no margin and the screen leaks in. Verify the built file frame by frame around every death in the source VOD before presenting. A WASTED screen anywhere in the movie is a broken cut, full stop.
- **A HARD COMPRESSOR BOOSTS THE AVERAGE INTO CLIPPING — ONLY TAME THE PEAKS.** A compressor with a low threshold (-18dB) compresses almost everything and lifts the average into the peaks. Use only a gentle peak-tamer (threshold -6dB, ratio 4:1) that touches just the loudest peaks and does not lift the floor, and verify the BUILT file's true peak and loudness before presenting. A compressor is not a fix for low loudness; the loudness target is set in the loudnorm, not by squeezing the mix.
- **THE ALIMITER IS THE CLIPPER — NEVER USE ALIMITER ON THE FINAL MUX.** The ffmpeg alimiter BOOSTS the signal instead of capping it. A 60s test of the norm+bed mix peaked at -1.9 dB with NO limiter, but hit 0.0 dB with alimiter at limit 0.71 AND at 0.50. The final mux uses NO alimiter; the mix peaks clean on its own. Never put an alimiter on the final mux again.
- **MEASUREMENT RULE.** ffmpeg measurement helpers (volumedetect, loudnorm, blackdetect) must NEVER run with `-v error` — it suppresses the parsed output and fallback values fake a measurement.

## YOUTUBE UPLOAD AND PACKAGING (standing, from EP12 2026-12-01)

- Upload via YouTube Data API (`yt_api_stv`, assert channel UCzbT-BBimAgOo4P0729dWEg "SHAMZ TV"). Upload as unlisted first, set the thumbnail, flip to Public, add to playlist PL38fNXJcVlaSMSkgsEF9-8MryjIX1HCNK at position 0.
- Thumbnails are generated with text baked in (never raw stills, never pasted-on text). $shamz picks the main; his own supplied thumbnails overrule generated ones.
- Titles ≤100 chars. The video title must match the thumbnail text.
- Full packaging: playlist + pinned comment + Community post (image = video frame, never the thumbnail); AI disclosure No; Shorts remixing max "Allow only audio remixing".
- Pinned comment and Community post need the force-ssl scope, which the API token does not have (403). Those two are Studio/browser steps, not API steps.
- The token dies ~7 days after authorisation (OAuth app in Testing). Re-auth via `~/workspace/tools/youtube-api/reauth_stv_web.py`, sign in shamz4200@gmail.com, pick SHAMZ TV.

## FIRST REAL MULTI-POV BUILD (2026-12-01, Fortnite Shamz + Realist P)

The first build under this skill with two real perspectives: Shamz POV (twitch.tv/videos/2946374676, "Aura Farming in Fortnite MovieMode", 17:04) and Realist P POV (twitch.tv/videos/2946377404, "Movie Mode 1", 14:57). Line both VODs up on one match timeline using the sync anchors above, cut to whoever is DOING the thing, and re-anchor with a map after every split.
