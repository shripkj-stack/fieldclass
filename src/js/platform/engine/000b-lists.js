/*fc-engine:begin*/
/* v1.77: the largest and smallest value, and adding a list to a list, for lists of any length. Math.max(...list) and
   push(...list) hand every value over as one argument, and a browser stops above about 125,000. Same results otherwise. */
function fcMax(a){let m=-Infinity;for(const v of a){const x=+v;if(x!==x)return NaN;if(x>m)m=x}return m}
function fcMin(a){let m=Infinity;for(const v of a){const x=+v;if(x!==x)return NaN;if(x<m)m=x}return m}
function fcPush(to,a){for(const v of a===to?a.slice():a)to.push(v);return to.length}
/*fc-engine:end*/
