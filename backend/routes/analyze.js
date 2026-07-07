const express = require('express');
const router = express.Router();
const transcriptIngestion = require('../services/transcriptIngestion');
const promptBuilder = require('../services/promptBuilder');
const claudeService = require('../services/claudeService');
const responseValidator = require('../services/responseValidator');

router.post('/', async (req, res) => {
  try {
    const { metadata, transcript } = req.body;

    if (!transcript || transcript.trim().length < 200) {
      return res.status(400).json({ error: 'Transcript is too short to analyze.' });
    }

    const parsedTranscript = transcriptIngestion.parse(transcript);
    const prompt = promptBuilder.build(metadata, parsedTranscript);
    const rawResponse = await claudeService.analyze(prompt);
    const coachingReport = responseValidator.validate(rawResponse);

    res.json({ coachingReport });
  } catch (err) {
    console.error('Analysis failed:', err.message);
    res.status(500).json({ error: 'Analysis failed. Please try again.' });
  }
});

module.exports = router;
