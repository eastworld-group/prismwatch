var e=Object.defineProperty,t=(t,n)=>{let r=Object.setPrototypeOf({},null);for(var i in t)e(r,i,{get:t[i],enumerable:!0});return n&1||e(r,Symbol.toStringTag,{value:`Module`}),n&2?r:Object.preventExtensions(r)};(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var n=[1,2,4],r=t({default:()=>A}),i=`#0b1c22`,a=`#1d373f`,o=`#2d4d56`,s=`#44696f`,c=`#6b959a`,l=`#c3e6e0`,u=`#2f6f6b`,d=`#4d948c`,f=`#1f4c4b`,p=`#d9caa4`,m=`#f1e6c8`,h=`#a18e69`,g=`#6e604a`,_=`#c9913f`,v=`#e6b766`,y=`#8c5f2b`,b=`#5ab8ff`,x=`#ffc873`,S=(e,t,n=``)=>`<path d="M${e}Z" fill="${t}"${n}/>`,C=(e,t=l,n=1.6,r=``)=>`<path d="M${e}" fill="none" stroke="${t}" stroke-width="${n}"${r}/>`,w=(e,t,...n)=>n.map(([n,r])=>`<circle cx="${n}" cy="${r}" r="${e}" fill="${t}"/>`).join(``),T=e=>`<g transform="translate(200 0) scale(-1 1)">${e}</g>`,E=(e,t,n)=>`<g transform="translate(${e} -50)">${S(`-8 12L-8 -10L0 -30L8 -10L8 12`,p)+S(`2 12L2 -25L8 -10L8 12`,h)+S(`-8 -9L-8 -11L0 -30L8 -11L8 -9`,t)+S(`0 -30L8 -11L8 -9L2 -9`,n)+C(`-7.2 8L-7.2 -11L0 -28`,`#fff4dc`,1.2)}</g>`,ee=`<g transform="translate(35 97) rotate(-3)">${[S(`2 -14L24 -14L30 16L6 16`,a),S(`4 -10L12 -10L16 14L9 14`,s),E(-19,`#ff5a47`,`#b93226`),E(0,`#6fe08a`,`#3a9a57`),E(19,b,`#2f78bd`),S(`-30 -50L28 -50L28 -10L21 -1L-22 -1L-30 -10`,o),S(`14 -50L28 -50L28 -10L21 -1L12 -1`,a),S(`-30 -50L28 -50L28 -43L-30 -43`,c),S(`12 -50L28 -50L28 -43L12 -43`,s),C(`-19 -50L-19 -43M0 -50L0 -43M19 -50L19 -43`,i,9),S(`-26 -38L24 -38L24 -12L18 -5L-20 -5L-26 -12`,p),S(`12 -38L24 -38L24 -12L18 -5L8 -5`,h),S(`-26 -38L24 -38L24 -35L-26 -35`,m),C(`-30 -10L-30 -50L28 -50`),C(`-19 -29L-19 -14M-14 -29L-14 -14M-9 -29L-9 -14M-4 -29L-4 -14M-23 -16L0 -27`,g,1.8),w(1.5,g,[19,-31],[19,-14])].join(``)}</g>`,D=[S(`72 170L96 170L94 196L64 196`,a),S(`72 170L84 170L78 196L64 196`,o),S(`56 188L86 188L88 228L30 228L34 214L50 208`,s),S(`74 188L86 188L88 228L70 228`,a),S(`34 214L50 208L74 210L72 228L30 228`,o),S(`34 214L50 208L74 210L73 215L33 218`,c),S(`54 180L84 178L88 192L82 206L58 206L51 194`,_),S(`74 179L84 178L88 192L82 206L70 206`,y),S(`54 180L84 178L86 184L53 186`,v),C(`48 218L46 228M62 218L61 228`,i,2),w(1.6,y,[59,194],[63,201])].join(``),te=[D,C(`30 227L34 214L50 208M51 194L54 180`),T(D),C(`169 227L166 214L150 208`),S(`74 156L128 156L132 180L112 190L88 190L68 180`,a),S(`74 156L96 156L94 188L88 190L68 180`,o),C(`72 167L130 167`,i,2),S(`54 110L72 98L128 98L146 110L146 128L130 160L72 160L58 132`,o),S(`56 112L74 100L126 100L144 112L142 130L122 154L80 154L62 132`,u),S(`112 100L126 100L144 112L142 130L122 154L106 154`,f),S(`56 112L74 100L98 100L94 106L76 108L60 120`,d),S(`74 104L126 104L132 122L120 133L82 133L68 122`,`#16383a`),S(`62 132L77 127L86 154L80 154`,p),C(`65 135L77 131L84 152`,m,1.2),C(`58 118L62 132L80 154L122 154`,l,1.4),S(`84 131L118 131L113 153L89 153`,i),S(`87 133L115 133L114 138L88 138`,x),S(`89 140L113 140L112 145L90 145`,`#ff9d3c`),S(`91 147L111 147L110 151L92 151`,`#c4581f`),S(`93 134L109 134L108 137L94 137`,`#fff3d6`),w(1.6,l,[134,122],[127,140]),w(1.3,g,[69,136],[80,149])].join(``),ne=[S(`38 118L64 122L36 160L10 150`,a),S(`38 118L52 120L24 154L10 150`,s),S(`8 146L22 138L36 146L70 160L64 182L22 172L8 162`,o),S(`8 146L22 138L36 146L70 160L68 166L28 156L10 156`,c),S(`26 150L52 158L48 176L22 170`,_),S(`26 150L52 158L51 162L25 155`,v),S(`56 158L70 156L80 164L79 178L70 185L56 182`,s),S(`70 156L80 164L79 178L70 185L68 170`,a),C(`66 163L79 166M65 170L79 172M65 176L76 179`,i,1.6),C(`9 160L8 146L22 138`),S(`32 112L42 98L62 98L72 110L68 130L36 132`,p),S(`58 98L62 98L72 110L68 130L54 131`,h),S(`32 112L42 98L62 98L64 103L46 105L36 116`,m),C(`36 131L32 112L42 98L61 98`),w(1.6,g,[42,122],[50,112])].join(``),re=[S(`84 96L114 96L118 124L80 124`,a),C(`82 116L116 116`,i,2),S(`80 104L118 104L117 120L108 127L90 127L81 120`,s),S(`106 104L118 104L117 120L108 127L102 127`,a),C(`90 114L90 122M96 114L96 124M102 114L102 124M108 114L108 122`,i,2.4),C(`81 120L90 127L108 127`),S(`76 68L123 68L124 100L75 100`,i),S(`80 86L94 88L94 94L82 92.5`,x),S(`86 88L92 89L92 92L87 91.5`,`#fff3d6`),S(`105 85L120 78L119 91L105 93`,x),S(`107 86L114 83L114 90L107 91`,`#fff3d6`),C(`79 95L93 97M106 96L121 94`,s,2),S(`99 91L111 94L127 94L135 116L121 117L112 112L99 115L86 112L77 117L63 116L71 94L87 94`,i),S(`99 94L110 97L125 97L132 113L122 114L112 109L99 112`,h),S(`99 94L88 97L73 97L66 113L76 114L86 109L99 112`,p),S(`99 94L88 97L73 97L71 101L88 101L99 98L110 101L127 101L125 97L110 97`,m),C(`99 98L99 111M84 101L79 112M114 101L119 112`,g,1.5),S(`71 76L74 60L74 45L85 45L85 54L93 54L93 43L107 43L107 54L115 54L115 50L120 46L126 48L126 60L130 67L121 73L103 81L95 83L76 82`,_),S(`100 54L107 54L107 43L103 43L103 54M115 54L115 50L120 46L126 48L126 60L130 67L121 73L103 81L101 66`,y),S(`74 60L126 60L128 66L101 68L73 66`,v),S(`103 60L126 60L128 66L101 68`,_),C(`72 75L74 60L74 45L85 45M93 53L93 43L107 43M116 50L120 46L126 48`),C(`87 68L92 74L89 81`,y,1.6),w(1.6,g,[79,74],[119,71])].join(``),ie=[S(`134 118L158 118L158 150L136 156`,a),S(`134 118L144 118L145 154L136 156`,s),S(`130 148L146 142L176 148L178 168L144 176L131 166`,o),S(`130 148L146 142L176 148L176 153L146 150L131 155`,c),S(`136 154L158 152L158 170L144 173L135 164`,_),S(`136 154L158 152L158 156L136 159`,v),S(`162 146L180 146L186 152L186 166L178 172L162 172`,s),S(`162 146L180 146L186 152L164 152`,c),C(`166 158L186 157M166 164L185 163`,i,1.8),S(`136 99L136 92L142 92L142 96L146 96L146 92L152 92L152 99`,c),S(`128 110L138 98L156 98L166 112L162 132L132 130`,p),S(`150 98L156 98L166 112L162 132L148 131`,h),S(`128 110L138 98L156 98L158 103L142 105L132 115`,m),C(`132 129L128 110L138 98L155 98`),w(1.6,g,[138,120],[146,111])].join(``),O=`transform="translate(166 158) rotate(3)"`,k=`<g ${O}>${[S(`-14 4L14 4L16 24L10 32L-10 32L-16 24`,a),S(`-14 4L-2 4L-3 32L-10 32L-16 24`,s),C(`-15 14L15 14M-15 21L15 21`,i,2),S(`-15 -62L15 -62L15 -122L-15 -122`,c),S(`5 -62L15 -62L15 -122L5 -122`,o),S(`-7 -64L7 -64L7 -122L-7 -122`,i),S(`-4.5 -64L4.5 -64L4.5 -122L-4.5 -122`,b),S(`-1.7 -64L1.7 -64L1.7 -122L-1.7 -122`,`#eaf7ff`),...[-76,-91,-106].map(e=>S(`-18 ${e}L18 ${e}L18 ${e+7}L-18 ${e+7}`,s)+S(`5 ${e}L18 ${e}L18 ${e+7}L5 ${e+7}`,o)),S(`-15 -112L-22 -118L-22 -127L-17 -127L-17 -131L-22 -131L-22 -146L22 -146L22 -131L17 -131L17 -127L22 -127L22 -118L15 -112`,s),S(`8 -112L15 -112L22 -118L22 -127L17 -127L17 -131L22 -131L22 -146L8 -146`,o),S(`-22 -146L22 -146L22 -140L-22 -140`,_),S(`8 -146L22 -146L22 -140L8 -140`,y),S(`-9 -114L-9 -140L-6 -151L6 -151L9 -140L9 -114`,i),S(`-6 -116L-6 -139L-4 -148L4 -148L6 -139L6 -116`,b),S(`-2.5 -116L-2.5 -138L0 -146L2.5 -138L2.5 -116`,`#eaf7ff`),S(`-17 -66L17 -66L22 -56L22 -8L16 6L-16 6L-22 -8L-22 -56`,o),S(`4 -66L17 -66L22 -56L22 -8L16 6L4 6`,a),S(`-17 -58L10 -58L15 -50L15 -16L-17 -16`,u),S(`4 -58L10 -58L15 -50L15 -16L2 -16`,f),S(`-17 -58L10 -58L12 -55L-17 -55`,d),S(`-10 -44L-4 -50L12 -34L6 -28`,_),C(`-21 -8L-22 -56L-17 -66M-15 -66L-15 -112L-22 -118L-22 -126M-22 -131L-22 -146L-10 -146`),w(1.5,l,[-13,-51],[-13,-21],[10,-21])].join(``)}</g>`,A={id:`rook-claude`,name:`Rook`,author:`claude`,idea:`A walking siege tower: a battlement head sunk low between a boxed rack of pointed missiles and an upright cannon as tall as he is, one fist planted on his hip.`,sockets:{muzzle:{x:173,y:10},racks:[{x:12,y:18},{x:32,y:17},{x:50,y:16}]},parts:[{name:`back`,z:0,pivot:{x:54,y:104},svg:ee},{name:`body`,z:1,pivot:{x:100,y:228},svg:te},{name:`armBack`,z:2,pivot:{x:52,y:114},svg:ne},{name:`head`,z:5,pivot:{x:99,y:114},svg:re},{name:`prop`,z:3,pivot:{x:166,y:158},svg:k},{name:`armFront`,z:4,pivot:{x:146,y:114},svg:ie},{name:`glow`,z:6,pivot:{x:166,y:158},blend:`add`,svg:`<defs><radialGradient id="rook-claude-glow"><stop offset="0" stop-color="${b}" stop-opacity=".75"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></radialGradient></defs><g ${O}><ellipse cx="0" cy="-124" rx="24" ry="33" fill="url(#rook-claude-glow)"/></g>`}]},j=t({default:()=>V}),M=`#11242e`,N=`#9ccdc7`,P=`#d5c8a3`,F=`#ae7945`;function I(e,t){return`<g transform="translate(${e} ${t})">
    <path fill="${N}" d="M-7 40V14L0 0 7 14V40Z"/>
    <path fill="#455967" d="M-5 40V15H7V40Z"/>
    <path fill="${P}" d="M-5 16H2V36H-5Z"/>
    <path fill="#ff5a47" d="M-6 13L0 0 6 13Z"/>
    <path fill="#ffba92" d="M-6 13L0 0 -3 13Z"/>
    <path fill="${M}" d="M-7 20H7V23H-7Z"/>
  </g>`}var ae=`<g transform="translate(-6 0) rotate(-13 53 87)">
  ${I(34,18)}${I(53,7)}${I(71,20)}
  <path fill="${M}" stroke="#638a92" stroke-width="2" d="M22 47H41V36H64V47H81V91L72 107H35L22 88Z"/>
  <path fill="#466271" d="M23 48H40V85H23ZM43 37H62V85H43ZM65 48H81V85H65Z"/>
  <path fill="${N}" d="M23 85V48H40V52H26V85ZM43 85V37H62V41H46V85ZM65 76V48H81V52H68V76Z"/>
  <path fill="#253946" d="M33 53H40V85H33ZM55 42H62V85H55ZM76 53H81V85H76Z"/>
  <path fill="${F}" d="M19 62H80V77H19Z"/>
  <path fill="#e4b672" d="M19 77V62H80V65H24V77Z"/>
  <path fill="${M}" d="M29 66H35L31 74H25ZM39 66H45L41 74H35Z"/>
</g>`,oe=`<g transform="translate(4 -3)">
  <path fill="${M}" d="M81 73H118L112 99 98 105 84 99Z"/>
  <path fill="#63828a" d="M76 65L85 55 115 53 125 61V86L113 99H90L77 87Z"/>
  <path fill="${M}" d="M78 67L116 59 124 63V84L112 96H91L78 85Z"/>
  <path fill="#394f5d" d="M81 80L101 84 121 78 116 90 107 96H94L84 90Z"/>
  <path fill="#799394" d="M81 80L101 84 121 78 118 82 101 87 83 84Z"/>
  <path fill="${M}" d="M92 87L95 88 96 93 93 92ZM98 89H101V94H98ZM104 88L107 87V93L104 94Z"/>
  <path fill="#ffc873" d="M81 69L99 73V80L84 78ZM104 73L120 68 117 77 104 80Z"/>
  <path fill="#fff4c9" d="M89 72L97 73V77L89 76ZM105 73L113 71V75L105 77Z"/>
  <path fill="#8d775a" d="M74 69L78 57 88 51H115L125 58 127 67 102 74Z"/>
  <path fill="${P}" d="M74 67L78 57 88 51H115L125 58 116 65 102 71Z"/>
  <path fill="#fff0cc" d="M74 67L78 57 88 51H115L119 54 88 55 81 59Z"/>
  <path fill="#7a6a53" d="M93 66L97 64 95 68 92 68Z"/>
  <path fill="#645849" d="M86 56L90 56 86 62 88 62 83 68 84 61 82 61Z"/>
  <path fill="#53737b" d="M100 54L104 48H114L119 53 113 62 99 65Z"/>
  <path fill="${N}" d="M100 54L104 48H114L116 50H105L102 55 99 65Z"/>
  <path fill="${M}" d="M104 58H107V61H104ZM111 52H114V55H111Z"/>
  <path fill="#53737b" d="M120 71L126 68 128 72V83L120 87Z"/>
  <path fill="${N}" d="M120 71L126 68 128 72 123 73 120 83Z"/></g>`;function L(e){return`<g transform="${e?`translate(192 0) scale(-1 1)`:`translate(0 0)`}">
    <path fill="${M}" stroke="#54747e" stroke-width="2" d="M61 147H95L90 178 80 196 84 222 78 228H28V215L39 205 44 177Z"/>
    <path fill="#485e6b" d="M62 155H90L83 179 73 190 50 179Z"/>
    <path fill="#25414e" d="M65 162H87L84 169H61ZM46 186H78V209H40Z"/>
    <path fill="#739497" d="M46 193L76 197V201L45 198Z"/>
    <path fill="#42676c" stroke="${M}" stroke-width="3" d="M43 174L51 168 78 174 74 192 65 197 39 191Z"/>
    <path fill="${N}" d="M40 190L43 174 51 168 78 174 76 177 52 172 46 176Z"/>
    <path fill="#25424c" d="M65 187L78 174 74 192 65 197Z"/>
    <path fill="${e?F:P}" d="M47 177L61 179 59 188 44 186Z"/>
    <path fill="#4a626e" d="M29 215L43 203 72 205 82 218 79 222H29Z"/>
    <path fill="#729292" d="M29 215L43 203 72 205 65 214Z"/>
    <path fill="${N}" d="M29 215L43 203 72 205 44 206 35 215Z"/>
    <path fill="#243946" d="M65 214L72 205 82 218 79 222H65Z"/>
    <path fill="#66808a" d="M28 226H80L78 229H28ZM28 215H31V225H28ZM79 218L82 221 81 225H78ZM33 218H39V224H33ZM45 218H51V224H45Z"/>
  </g>`}var se=`
  ${L(!1)}${L(!0)}
  <path fill="${M}" d="M53 95L75 80 126 83 146 106 126 140 122 162 109 172H82L64 159 62 139Z"/>
  <path fill="#435761" d="M65 144L96 151 125 142 120 159 97 165 69 158Z"/>
  <path fill="${M}" d="M67 149L96 156 123 148V152L96 160 67 153Z"/>
  <path fill="#315259" stroke="${M}" stroke-width="3" d="M48 104L64 83 97 98 132 85 148 105 127 139 98 150 65 139Z"/>
  <path fill="#527b7c" d="M48 104L64 83 97 98 132 85 148 105 98 122Z"/>
  <path fill="${P}" d="M53 101L64 83 99 99 132 85 142 99 99 118Z"/>
  <path fill="#fff0ca" d="M53 101L64 83 99 99 132 85 134 89 99 103 65 88Z"/>
  <path fill="#77684e" d="M63 99L70 96 68 99 77 98 64 103ZM107 108L114 102 111 108Z"/>
  <path fill="#9b886a" d="M54 101L99 113 142 99 99 122Z"/>
  <path fill="#172d37" d="M62 116L83 124 85 139 68 133ZM115 124L134 116 126 134 112 139Z"/>
  <path fill="#729395" d="M67 122L80 127V130L68 125ZM117 127L130 122 129 125 116 130Z"/>
  <circle cx="99" cy="124" r="18" fill="${M}" stroke="#869995" stroke-width="2"/>
  <path fill="#668488" d="M94 109H104V112H94ZM94 136H104V139H94ZM84 119H87V129H84ZM111 119H114V129H111Z"/>
  <circle cx="99" cy="124" r="12" fill="#925939"/>
  <circle cx="99" cy="124" r="9" fill="#ffc873"/>
  <path fill="#fff6ce" d="M94 124L99 117 104 124 99 131Z"/>`,R=`<g transform="translate(4 -5) rotate(6 53 107)">
  <path fill="${M}" stroke="#658791" stroke-width="2" d="M64 98L48 90 26 104 21 131 11 148 14 173 23 180H37L43 167 41 144 56 124 67 121Z"/>
  <path fill="#42616c" d="M31 119H54L42 143 21 138Z"/>
  <path fill="${F}" stroke="${M}" stroke-width="3" d="M12 117L18 91 33 81 55 84 68 101 59 125 26 130Z"/>
  <path fill="#d4a861" d="M12 117L18 91 33 81 55 84 45 113Z"/>
  <path fill="#ffe1a6" d="M12 117L18 91 33 81 55 84 33 85 21 94Z"/>
  <path fill="#8b633d" d="M36 86L40 85 32 93 30 93ZM15 110L22 106 20 111 14 114Z"/>
  <path fill="#75523c" d="M12 117L45 113 68 101 59 125 26 130Z"/>
  <path fill="${P}" d="M19 111L22 97 43 93 40 107Z"/>
  <path fill="#635747" d="M25 99H28V102H25ZM34 102H37V105H34Z"/>
  <path fill="#4b7075" d="M9 144L19 132 42 139 44 160 37 168 7 161Z"/>
  <path fill="${N}" d="M7 161L9 144 19 132 42 139 20 136 12 146Z"/>
  <path fill="#284550" d="M37 148L42 139 44 160 37 168Z"/>
  <path fill="#344e5a" d="M15 146L32 150 31 154 14 150ZM14 153L31 157 30 161 13 157Z"/>
  <path fill="#91b3b3" d="M12 160L36 166 44 157 44 161 37 169 12 163Z"/>
  <path fill="#6b8490" d="M16 166L22 167 23 175 17 172ZM25 168L31 169V177H26ZM34 169L40 168 39 176H34Z"/></g>`,z=`<g transform="translate(0 -6)">
  <path fill="${M}" stroke="#557584" stroke-width="2" d="M126 96L148 89 163 113 154 125 178 135 170 162 144 167 123 149 134 120Z"/>
  <path fill="#456976" stroke="${M}" stroke-width="3" d="M116 110L124 89 142 83 156 90 162 109 139 126Z"/>
  <path fill="${N}" d="M116 110L124 89 142 83 156 90 142 87 127 92Z"/>
  <path fill="${P}" d="M123 108L129 95 148 89 143 112 138 117Z"/>
  <path fill="#48616f" d="M123 144L134 124 153 129 175 139 167 160 143 164Z"/>
  <path fill="#789292" d="M123 144L134 124 153 129 137 130 127 147Z"/>
  <circle cx="139" cy="145" r="10" fill="${M}"/>
  <circle cx="139" cy="145" r="6" fill="#658086"/></g>`,B=`translate(0 -6) rotate(5 164 143)`,V={id:`rook-codex`,name:`Rook`,author:`codex`,idea:`A squat fortress braces on flared boots, its low brow between a staggered rocket rack and a forked siege cannon.`,sockets:{muzzle:{x:173,y:22},racks:[{x:30,y:12},{x:14,y:26},{x:49,y:19}]},parts:[{name:`back`,pivot:{x:47,y:87},z:0,svg:ae},{name:`armBack`,pivot:{x:57,y:102},z:1,svg:R},{name:`body`,pivot:{x:96,y:228},z:2,svg:se},{name:`head`,pivot:{x:105,y:89},z:3,svg:oe},{name:`armFront`,pivot:{x:137,y:100},z:4,svg:z},{name:`prop`,pivot:{x:164,y:137},z:5,svg:`<g transform="${B}">
  <path fill="${M}" stroke="#799da3" stroke-width="2" d="M154 67V31H174V67L179 77V105L186 111V149L175 159H151L143 151V109L149 103V75Z"/>
  <path fill="#5ab8ff" d="M156 28H172V40H156ZM156 45H172V50H156ZM156 55H172V60H156Z"/>
  <path fill="#dbfaff" d="M156 28H172V32H156Z"/>
  <path fill="#466372" d="M146 16H154V65H146ZM174 16H182V65H174Z"/>
  <path fill="${N}" d="M146 16H154V20H149V63H146ZM174 16H182V20H177V63H174Z"/>
  <path fill="${M}" d="M144 23H154V30H144ZM174 23H184V30H174Z"/>
  <path fill="#779399" d="M144 23H154V27H144ZM174 23H184V27H174Z"/>
  <path fill="#34515c" d="M145 64H183V80L177 85H151L145 80Z"/>
  <path fill="${P}" d="M145 64H183V75H145Z"/>
  <path fill="#99896a" d="M174 64H183V75H174Z"/>
  <path fill="#71624f" d="M151 64H155L151 71H147ZM158 64H162L158 71H154Z"/>
  <path fill="#65858d" d="M150 84H156V110H150ZM172 84H178V110H172Z"/>
  <path fill="#5ab8ff" d="M161 81H167V115H161Z"/>
  <path fill="#32535e" d="M143 111L152 101H176L186 111V141H143Z"/>
  <path fill="#557c80" d="M143 111L152 101H176L169 136H143Z"/>
  <path fill="${N}" d="M143 141V111L152 101H176L154 105 147 113Z"/>
  <path fill="${M}" d="M152 114H170L169 118H151ZM151 122H168L167 126H150Z"/>
  <path fill="${F}" d="M143 137H186V149L175 159H152L143 151Z"/>
  <path fill="#785439" d="M178 137H186V149L175 159H167Z"/>
  <path fill="#e0ae68" d="M143 137H173L167 151H143Z"/>
  <path fill="#f1ca8b" d="M143 137H173L172 140H146L143 150Z"/>
  <path fill="#674834" d="M149 143H152V146H149ZM178 146H181V149H178Z"/>
  <circle cx="164" cy="143" r="9" fill="${M}"/>
  <circle cx="164" cy="143" r="5" fill="#779197"/>
</g>`},{name:`glow`,pivot:{x:164,y:137},z:6,blend:`add`,svg:`<defs><radialGradient id="rook-codex-flare">
        <stop stop-color="#5ab8ff" stop-opacity=".8"/>
        <stop offset="1" stop-color="#000000" stop-opacity="0"/>
      </radialGradient></defs>
      <ellipse transform="${B}" cx="164" cy="31" rx="19" ry="21" fill="url(#rook-codex-flare)"/>`}]},H=Object.assign({"./robots/rook.claude.ts":r,"./robots/rook.codex.ts":j}),U=Object.keys(H).sort().map(e=>H[e].default);function W(e){return[...e.parts].sort((e,t)=>e.z-t.z)}function G(e){return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240" width="200" height="240">${e}</svg>`}function K(e,t={}){let n=W(e).filter(e=>!(t.silhouette&&e.blend===`add`)).map(e=>`<g data-part="${e.name}"${e.blend===`add`?` style="mix-blend-mode:screen"`:``}>${e.svg}</g>`).join(``);if(!t.silhouette)return G(n);let r=`${e.id}-sil`;return G(`<filter id="${r}" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"/></filter><g filter="url(#${r})">${n}</g>`)}function ce(e){return`data:image/svg+xml;charset=utf-8,${encodeURIComponent(e)}`}var le=`modulepreload`,ue=function(e){return`/prismwatch/`+e},de={},q={},J=function(e){return e.pathname.endsWith(`.css`)},et=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},tt=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);r=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var r;t=ue(t,n);let i=(r=t,import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)),o=J(i);return et(de,i.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=o?e.styles:e.all,n=o?q[i.href]:void 0;if(!n&&t.has(i.href))return;let r=document.createElement(`link`);if(r.rel=o?`stylesheet`:le,o||(r.as=`script`),r.crossOrigin=``,r.href=i.href,a&&r.setAttribute(`nonce`,a),n&&delete q[i.href],n?.isConnected?n.replaceWith(r):document.head.appendChild(r),o)return new Promise((e,t)=>{let n=a=>{r.removeEventListener(`load`,n),r.removeEventListener(`error`,n),a.type===`error`?(q[i.href]=r,t(Error(`Unable to preload CSS for ${i}`))):e(a)};r.addEventListener(`load`,n),r.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},Y=document.querySelector(`#app`),X=e=>String.fromCharCode(65+e),Z=U.filter(e=>e.name===`Rook`);Y.innerHTML=`
  <h1>Prismwatch</h1>
  <p class="dim">Phase 1 preview. The game comes next.</p>

  <h2>Pick your robot</h2>
  <p>This is Rook, the old siege robot you start as. The small pictures show him at game size, and as a plain black shape.</p>
  <div class="duel">${Z.map((e,t)=>`
    <figure>
      <div class="big" role="img" aria-label="Robot ${X(t)}, large">${K(e)}</div>
      <div class="small"><span role="img" aria-label="Robot ${X(t)}, game size">${K({...e})}</span><span role="img" aria-label="Robot ${X(t)}, silhouette">${K(e,{silhouette:!0})}</span></div>
      <figcaption><strong>Robot ${X(t)}</strong></figcaption>
    </figure>`).join(``)}
  </div>

  <h2>Try the missiles</h2>
  <p>Rook fires on his own. Hold your thumb on the sky and move it: missiles and lasers go for whatever you lock. You cannot lose yet, this only checks touch and speed on your phone.</p>
  <div class="bar">
    <button id="speed" type="button">Speed x1</button>
    ${Z.map((e,t)=>`<button type="button" data-robot="${t}" aria-pressed="${t===0}">Robot ${X(t)}</button>`).join(``)}
  </div>
  <div class="stage" id="stage"></div>
  <div class="meter" id="meter"><i></i></div>
  <p class="read dim" id="read">Starting…</p>`,Y.querySelectorAll(`.small span:first-child svg, .small span:last-child svg`).forEach((e,t)=>{let n=[...e.querySelectorAll(`[id]`)].map(e=>e.id),r=e.outerHTML;for(let e of n)r=r.replaceAll(`id="${e}"`,`id="${e}-s${t}"`).replaceAll(`url(#${e})`,`url(#${e}-s${t})`);e.outerHTML=r});var Q=document.querySelector(`#read`),$=e=>{Q.textContent=`The test could not start on this browser: ${e instanceof Error?e.message:String(e)}`};(async function(){let{startSkyTest:e}=await tt(async()=>{let{startSkyTest:e}=await import(`./skyTest-Dre9IwPM.js`);return{startSkyTest:e}},[]),t=document.querySelector(`#stage`);t.addEventListener(`contextmenu`,e=>e.preventDefault());let{scene:r,game:i}=e(t,Z),a=document.querySelector(`#speed`);a.addEventListener(`click`,()=>{let e=n[(n.indexOf(r.clock.speed)+1)%n.length];r.clock.speed=e,a.textContent=`Speed x${e}`});let o=[...document.querySelectorAll(`[data-robot]`)];for(let e of o)e.addEventListener(`click`,()=>{r.showRobot(Number(e.dataset.robot));for(let t of o)t.setAttribute(`aria-pressed`,String(t===e))});let s=document.querySelector(`#meter`),c=s.querySelector(`i`);i.events.once(`sky-failed`,$),i.events.once(`sky-ready`,()=>{document.documentElement.dataset.ready=`true`,i.events.on(`poststep`,()=>{let e=r.status();c.style.transform=`scaleX(${e.charge})`,s.classList.toggle(`empty`,e.empty),s.dataset.aim=e.aim.toFixed(3)}),window.setInterval(()=>{let e=r.status();Q.textContent=`${e.kills} destroyed. ${Math.round(e.fps)} frames a second. Game steps: ${Math.round(e.ticksPerSecond)} a second. Skipped: ${e.dropped.toFixed(1)} s.`},500)})})().catch($);export{ce as n,G as r,W as t};