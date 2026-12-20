/*fc-engine:begin*/
/* Computation from 1060-v1-55-personal-profile-name-title-photo-greeting-on-home.js: pure functions and constants (no page, no workspace). Checked by tests/check_engines.mjs. */
/* v1.55: personal profile — name, title, photo; greeting on Home; avatar in the top bar */
const PF_TITLES=['','Dr.','Prof.','Mr.','Ms.','Mrs.','Mx.'];
function pfGreeting(){const h=new Date().getHours();return h<5?'Good evening':h<12?'Good morning':h<17?'Good afternoon':'Good evening'}
/*fc-engine:end*/
