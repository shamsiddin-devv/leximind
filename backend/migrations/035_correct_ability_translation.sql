UPDATE word_senses AS sense
SET translation_uz = 'qobiliyat'
FROM words AS word
WHERE sense.word_id = word.id
  AND lower(word.text) = 'ability'
  AND lower(sense.translation_uz) = 'hokimiyat'
  AND sense.definition LIKE 'possession of the qualities%';
