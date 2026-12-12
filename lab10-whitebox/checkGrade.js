function checkGrade(score) {
  if (typeof score !== "number" || score < 0 || score > 100) {
    return "Invalid Score";
  }

  if (score >= 80) {
    return "A";
  } else if (score >= 60) {
    return "B";
  } else if (score >= 40) {
    return "C";
  } else {
    return "F";
  }
}

module.exports = checkGrade;
