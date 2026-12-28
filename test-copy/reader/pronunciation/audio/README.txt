Robin's approved pronunciation recordings.

Only add a recording after Robin has approved it. Copy the whole file (never a symlink or hard link)
into test-copy/reader/pronunciation/audio/ and mini-study-test/audio/, named <card-slug>-front.mp3 or
<card-slug>-back.mp3, for example 01-short-vowel-sit-front.mp3.

Register it under that card's "recordings" in test-copy/reader/pronunciation/data/cards.json,
test-copy/reader/pronunciation/data/cards-data.js and mini-study-test/sounds.json, in
test-copy/reader/pronunciation/audio/manifest.json, and in mini-study-test/app.appcache.

Never patch or overwrite an existing recording. A changed recording arrives as a whole new file:
save it with a new name such as 01-short-vowel-sit-front-v2.mp3 and point the card at that file.

The iPad mini app adds ?v=<contentVersion> from mini-study-test/sounds.json to every recording URL.
Whenever that content version changes, update every audio entry in mini-study-test/app.appcache
to the same ?v= value so the recordings remain available offline.
