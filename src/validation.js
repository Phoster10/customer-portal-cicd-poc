const MIN_TITLE = 3;
const MAX_TITLE = 120;
const MAX_DESCRIPTION = 2000;
const PRIORITIES = ['low', 'normal', 'high'];

function validateTicket(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return ['body must be a JSON object'];
  }
  const errors = [];
  const { title, description = '', priority = 'normal' } = input;
  const trimmed = typeof title === 'string' ? title.trim() : '';
  if (trimmed.length < MIN_TITLE || trimmed.length > MAX_TITLE) {
    errors.push(`title must be ${MIN_TITLE}-${MAX_TITLE} characters`);
  }
  if (typeof description !== 'string' || description.length > MAX_DESCRIPTION) {
    errors.push(`description must be a string of at most ${MAX_DESCRIPTION} characters`);
  }
  if (!PRIORITIES.includes(priority)) {
    errors.push(`priority must be one of ${PRIORITIES.join(', ')}`);
  }
  return errors;
}

module.exports = { validateTicket, PRIORITIES };
