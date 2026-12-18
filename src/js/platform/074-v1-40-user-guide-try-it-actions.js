/* ===================== v1.40: user-guide "Try it" actions ===================== */
Object.assign(UG_TRY,{glm:()=>{go('models');glmExample();setTimeout(()=>glmRun(),30)},power:()=>{PW.test='two';PW.solve='n';PW.v.delta='2.5';PW.v.sd='3';go('power');setTimeout(()=>pwRun(),30)},
 dose:()=>{go('biology');bioSetTab('doseresp');bioUseExample('drText');drRun()},surv:()=>{go('biology');bioSetTab('survival');bioUseExample('svText');svRun()},
 circ:()=>{go('biology');bioSetTab('circular');bioUseExample('ciText');bioCircPage();ciRun()},mantel:()=>{go('biology');bioSetTab('mantel');bioUseExample('mtA');bioUseExample('mtB');mtRun()}});


