SHOW COLUMNS FROM reports LIKE 'category';
SELECT category, COUNT(*) as total FROM reports GROUP BY category;
