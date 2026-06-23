// Reusable Logger Format
const logError = (filename, endpoint, error) => {
  console.error("\n=================== 💥 SERVER ERROR LOG ===================");
  console.error(`📅 TIME     : ${new Date().toLocaleString()}`);
  console.error(`📁 FILE     : ${filename}`);
  console.error(`🛣️  ENDPOINT : ${endpoint}`);
  console.error(`❌ MESSAGE  : ${error.message || error}`);
  if (error.stack) {
    console.error(`📍 STACK    : ${error.stack.split('\n')[1].trim()}`); // Shows exact file line number
  }
  console.error("===========================================================\n");
};