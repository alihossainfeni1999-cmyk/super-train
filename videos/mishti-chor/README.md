# মিষ্টি চোর (Mishti Chor)

Comedy Short, 9:16, 2:11. Cast = the locked puppets from `../muthi-chal`.
Voice: ElevenLabs eleven_v4, "Kupjoler Manush - Rural Desi Storyteller".

    python3 tools/align.py               # words.json + cues.json -> timings.json
    ./stills.sh .75                      # contact sheets in qa/
    node render.js frames frames 30 4    # all frames
    ./mux.sh youtube                     # subscribe ending
    VARIANT=facebook node render.js frames frames-facebook 30 4
    ./mux.sh facebook                    # like, comment, follow ending
    node render-thumb.js                 # thumbnail

Sound effects: `sfx/` (ElevenLabs), placed and mixed by `tools/mix.py`.
