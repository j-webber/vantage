/**
 * TranscriptIngestionService
 *
 * This is the abstraction seam for transcript sources.
 *
 * MVP: accepts raw pasted text and normalizes it.
 *
 * Future swap points — only this file changes:
 *   - Otter Enterprise API response → parse(otterApiPayload)
 *   - MCP tool result              → parse(mcpResult)
 *   - File upload (txt/pdf)        → parse(fileBuffer)
 *
 * The route, promptBuilder, claudeService, and responseValidator
 * never need to know where the transcript came from.
 */

function parse(rawText) {
  return rawText
    .trim()
    .replace(/\r\n/g, '\n')       // normalize line endings
    .replace(/\n{3,}/g, '\n\n');  // collapse excessive blank lines
}

module.exports = { parse };
