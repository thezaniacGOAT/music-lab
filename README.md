# Music Lab

An independent browser playground for the MPK mini IV. On Windows, double-click **Start Music Lab.cmd** with Node.js on your PATH. Alternatively run `node server.cjs` and open the printed local address in Chrome or Edge. The offline HTML file also supports mouse and keyboard play.

1. Click **Enable sound** for a brief test note. In Sound Lab play A W S E D F T G Y H U J K.
2. Connect the board, click **Connect MIDI**, allow access and choose its performance MIDI port. The selector stays disabled until an input is available.
3. Check MIDI Monitor for keys on channel 1 and pads on channel 10. Test modulation (CC 1), pitch bend and the first knob (previously observed as CC 24). Assignments vary by preset.
4. Hold a key and unplug the board. Sound should stop. Reconnect and reselect the input if needed. Try the Pad Challenge with on-screen pads or learned mappings.

The page runs locally without accounts, analytics, recordings or MIDI output. Only index.html is needed for static HTTPS hosting.

## Tests

With Node.js, Chrome and Playwright available, run `node test.cjs`. MIDI devices are simulated. Verify speaker output and actual USB behavior separately.
