var e=Object.defineProperty,t=(t,n)=>{let r=Object.setPrototypeOf({},null);for(var i in t)e(r,i,{get:t[i],enumerable:!0});return n&1||e(r,Symbol.toStringTag,{value:`Module`}),n&2?r:Object.preventExtensions(r)};(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var n=[1,2,4],r=t({default:()=>E}),i=`wick-claude`,a=`#0b2026`,o=`#143138`,s=`#1d444b`,c=`#2a5a60`,l=`#4f8485`,u=`#17383f`,d=`#3c5a60`,f=`#9a8f7c`,p=`#66675f`,m=`#c9cdbd`,h=`#e6e4d2`,g=`#f2a03d`,_=`#ffd083`,v=(e,t)=>`<path d="${e}" fill="${t}"/>`,y=(e,t,n=2)=>`<path d="${e}" fill="none" stroke="${t}" stroke-width="${n}" stroke-linejoin="round" stroke-linecap="round"/>`,b=`<defs><radialGradient id="${i}-spill" gradientUnits="userSpaceOnUse" cx="112" cy="92" r="88" fx="156" fy="54"><stop offset="0" stop-color="#ffb650" stop-opacity=".75"/><stop offset=".3" stop-color="#e07f28" stop-opacity=".36"/><stop offset=".65" stop-color="#8a4a1c" stop-opacity=".14"/><stop offset="1" stop-color="#8a4a1c" stop-opacity="0"/></radialGradient><radialGradient id="${i}-pool" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(116 228) scale(82 11)"><stop offset="0" stop-color="#e58a30" stop-opacity=".4"/><stop offset="1" stop-color="#8a4a1c" stop-opacity="0"/></radialGradient></defs>
<circle cx="112" cy="92" r="88" fill="url(#${i}-spill)"/><ellipse cx="116" cy="228" rx="82" ry="11" fill="url(#${i}-pool)"/>`,x=[v(`M58 114 Q42 112 34 122 L4 150 Q-1 158 7 165 L36 184 L50 168 L25 157 L58 138Z`,o),v(`M34 122 L4 150 Q-1 158 7 165 L14 169 Q8 161 13 154 L46 122Z`,s),y(`M38 118 L5 150 Q0 158 8 165 L32 181`,l,1.8),v(`M31 162 L43 168 L36 185 L25 178Z`,c),v(`M40 166 L58 166 L64 176 L58 187 L42 188 L34 182Z`,f),y(`M42 172 L52 171 M41 177.500 L53 177 M42 183 L52 182.500`,p,1.4)].join(``),S=[v(`M34 192 H68 V228 H18 Q16 214 34 210Z`,u),v(`M84 192 H114 V210 Q132 213 131 228 H84Z`,u),v(`M18 223 H68 V228 H18Z M84 223 H131 V228 H84Z`,d),y(`M34 210.500 Q17.500 214 18.500 224`,l,1.6),y(`M114 210.500 Q131 213.500 130.500 224`,g,1.8),v(`M50 112 H106 Q122 136 115 164 L125 203 L107 208 L100 202 L80 209 L62 203 L46 209 L24 203 L54 158Z`,s),v(`M82 150 L86 207 L80 209 L62 203 L46 209 L24 203 L54 158Z`,o),y(`M52 162 L25 202`,l,1.8),v(`M51 164 L116.500 162 L116.500 173 L47 175Z`,a),v(`M75 160 H90 V177 H75Z`,d),v(`M79 164.500 H86 V172.500 H79Z`,a),v(`M98 182 L111 180 L114 194 L101 196Z`,d),y(`M101.500 179 v5 M108 178 v5 M103.500 193 v5 M110.500 192 v5`,m,1.2),v(`M112 172 L116 172 L125 203 L115 205.800Z`,`#4a5444`),y(`M116.500 174 L124 202`,g,2),`<circle cx="89" cy="185" r="2.200" fill="#8fa09a"/><circle cx="90.500" cy="196" r="2.200" fill="#8fa09a"/>`,v(`M54 146 L57 153 L70 149.500 L85 158 L99 149 L110 156 L116 152 V140 H54Z`,a),v(`M36 134 Q40 108 58 100 H98 Q114 108 119 130 L121 145 L109 152 L99 145 L85 154 L70 146 L56 149Z`,c),y(`M37 133 Q41 110 56 102`,l,1.8),y(`M37 134 L56 148.500 L70 145.500 L85 153.500`,l,1.4),v(`M54 130 L46 98 L62 101 H98 L112 100 L109 126 L82 140Z`,o)].join(``),C=`<defs><radialGradient id="${i}-glass" gradientUnits="userSpaceOnUse" cx="156" cy="58" r="30"><stop offset="0" stop-color="#ffe6a6"/><stop offset=".5" stop-color="#f7ae49"/><stop offset="1" stop-color="#c8691f"/></radialGradient></defs>${[v(`M139 214 L147 205 L164 206 L175 212 L181 221 L178 229 H141 L137 224Z`,d),v(`M139 214 L147 205 L164 206 L158 215 L144 219Z`,`#58797a`),y(`M158 215 L161 222 L158 229 M161 222 L180 221 M144 219 L146 229`,a,1.6),v(`M151 78 H161 V194 L166 208 H146 L151 194Z`,a),y(`M152 84 V194 L147 207`,l,1.4),y(`M160 82 V194`,g,1.4),v(`M148 100 H164 V106 H148Z M148 190 H164 V196 H148Z`,d),v(`M140 84 H172 V90 H140Z`,o),`<circle cx="140" cy="87" r="4.500" fill="#3c5a60"/><circle cx="172" cy="87" r="4.500" fill="#3c5a60"/>`,v(`M134 34 H178 L169 74 H143Z`,`url(#${i}-glass)`),v(`M156 39 Q169 54 162 65 Q156 71 150 65 Q145 57 153 52 Q157 48 156 39Z`,`#fff6d8`),v(`M134 34 H138 L147 74 H143Z M174 34 H178 L169 74 H165Z`,a),v(`M141 72 H171 L164 81 H148Z`,o),v(`M128 36 L141 20 H171 L184 36Z`,o),v(`M128 36 L141 20 H151 L142 36Z`,c),v(`M148 20 L151 11 H161 L164 20Z`,d),`<circle cx="156" cy="8" r="4.500" fill="#4f8485"/>`,y(`M129 36 H183`,_,2),y(`M143 73.500 H169`,_,1.6)].join(``)}`,w=[v(`M90 126 Q102 112 117 124 L131 141 L146 127 L155 143 L137 166 Q128 172 118 164 L94 148Z`,s),v(`M90 126 Q102 112 117 124 L131 141 L124 149 L106 134 L94 148Z`,c),y(`M115 122 L131 140 L145 127`,g,2),v(`M139 131 L148 123 L157 141 L148 150Z`,d),v(`M148 125 Q158 119 168 126 Q173 134 168 144 Q159 150 151 146Z`,f),y(`M156 129 H169 M156 134.500 H170.500 M156 140 H169`,p,1.5),y(`M159 122.500 Q169 125 170.500 133`,_,1.8)].join(``),T=`<g transform="translate(0 5)">${[v(`M62 98 H98 V130 H62Z`,p),v(`M56 70 H104 L108 82 L107 92 L109 106 Q100 120 80 120 Q58 118 56 100Z`,f),v(`M56 70 H105 L108 79 L96 82 L72 83 L70 100 L58 100Z`,p),v(`M69 98 Q78 103 90 96 L90 108 L69 109Z`,`#b98c5e`),y(`M73.500 93 L70 94.500 M73.500 90.500 L69.500 89.500`,p,1.3),v(`M56 76 L66 80 L69 97 Q74 106 86 106 L110 104 Q117 118 111 129 L103 143 L95 136 L86 149 L77 139 L66 142 L62 131 L48 131 L53 120 L42 115 L50 107 L43 98 L54 92Z`,m),v(`M56 76 L66 80 L69 97 Q71 112 73 120 L77 139 L66 142 L62 131 L48 131 L53 120 L42 115 L50 107 L43 98 L54 92Z`,`#8fa09a`),v(`M64 118 Q72 127 84 125 Q94 124 100 116 Q106 123 113 121 L113 114 L66 112Z`,`#a3ada2`),y(`M86 131 L87 140 M98 126 L97 131`,`#a3ada2`,1.4),y(`M112 118 Q115 123 110 130 L103 142`,g,1.8),v(`M56 82 Q47 80 47 89 Q49 98 58 97Z`,p),y(`M54 86 Q51 86 51.500 91`,`#4b504c`,1.4),v(`M75 90.500 H92 Q91 96.500 83 96.500 Q77 95.500 75 90.500Z`,h),v(`M100.500 88.500 H108.500 Q108.500 95 101 95Z`,h),`<circle cx="86.500" cy="92.500" r="2.900" fill="#0b2026"/><circle cx="105.200" cy="90.300" r="1.900" fill="#0b2026"/><circle cx="87.700" cy="91.900" r="1" fill="#ffd083"/>`,v(`M73 91.500 L75 86 H93 V91 L76 91.500Z`,`#837b6c`),v(`M76 98 Q83 102.500 90 97.500 L89 100 Q83 104 77 100.500Z`,p),v(`M98 103 Q88 99 80 104 Q70 111 56 106 Q61 122 80 122 Q92 121 99 113 Q106 121 116 119 Q127 116 130 105 Q119 109 111 105 Q105 101 98 103Z`,h),y(`M91 108 Q83 115 71 115 M108 110 Q113 114 120 113`,`#a9b0a4`,1.4),v(`M94 82 Q93 91 89 96 Q86 107 98 108 Q111 110 118 104 Q125 96 116 92 Q109 90.500 104 93 L101 82Z`,f),v(`M104 93 Q109 90.500 116 92 Q125 96 118 104 Q111 110 98 108 Q111 105 111 99 Q109 95 104 93Z`,`#c48d54`),y(`M115 92 Q123.500 96 117.500 103.500`,_,1.8),v(`M62 85 L68 80 L66 74 L79 77 L95 86 L94 92 L84 87.500 L75 88 L73 85.500Z`,h),v(`M99 90.500 L102 83 L114 76 L112.500 82 L115 87 L106 87Z`,h),v(`M60 72 L57 49 L65 42 L98 29 L108 38 L104 72Z`,o),v(`M60 72 L57 49 L65 42 L78 37 L73 51 L77 72Z`,s),y(`M77.500 38 L73 51 L82 47.500`,l,1.4),v(`M58.500 59 L106 59 L104 72 H60Z`,d),y(`M98.500 30 L107 38.500 L105 59`,g,2),v(`M31 76 Q50 63 78 64 Q108 62 125 76 Q112 82 97 79 Q76 74 56 80 Q41 84 31 76Z`,c),y(`M52 68.500 Q62 65 76 65`,l,1.6),y(`M94 65 Q113 66.500 123.500 75.500`,g,2),v(`M37 52 L49 50 L50 72 Q49 76 47.500 72 Q46 68 45 73 V78 Q43 82 41.500 78 V73 Q40 70 39 73 Q37 76 36 72Z`,m),v(`M37 52 L49 50 V54 L37 56Z`,h),y(`M43.500 50.500 Q42.500 46 46 43.500`,l,2)].join(``)}</g>`,E={id:i,name:`Wick`,author:`claude`,idea:`A stout old man, fist on hip, who has pulled up the last street lamp, stone footing and all, and planted it beside him as if both had grown there.`,parts:[{name:`glow`,z:0,blend:`add`,pivot:{x:156,y:54},svg:b},{name:`armBack`,z:2,pivot:{x:52,y:130},svg:x},{name:`body`,z:3,pivot:{x:78,y:226},svg:S},{name:`prop`,z:4,pivot:{x:158,y:135},svg:C},{name:`armFront`,z:5,pivot:{x:104,y:132},svg:w},{name:`head`,z:6,pivot:{x:80,y:124},svg:T}]},D=t({default:()=>O}),O={id:`wick-codex`,name:`Wick`,author:`codex`,idea:`A squat old keeper in a low sea cap plants his boots wide and holds a tall lantern clear of his windblown beard.`,parts:[{name:`glow`,pivot:{x:163,y:121},z:0,blend:`add`,svg:`
        <defs>
          <radialGradient id="wick-codex-halo">
            <stop stop-color="#ffbc49" stop-opacity=".95"/>
            <stop offset=".56" stop-color="#ff9125" stop-opacity=".37"/>
            <stop offset="1" stop-color="#000000" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <ellipse cx="161" cy="64" rx="39" ry="63" fill="url(#wick-codex-halo)"/>
      `},{name:`body`,pivot:{x:70,y:226},z:1,svg:`
        <!-- Wide stance, separate soles and turned-up toes -->
        <path fill="#526567" d="M26 176L67 181L58 209L61 225L53 229H9L6 222L11 214L24 208Z
          M78 181L114 172L119 209L134 215L138 224L135 228H85L81 224L84 211Z"/>
        <path fill="#162c32" d="M27 183L66 184L57 209L59 225L9 226L8 221L14 215L28 211L23 207Z
          M80 183L112 180L118 210L133 216L136 225H84L86 211Z"/>
        <path fill="#0d2027" d="M25 200L59 195L56 209L40 206L48 211L29 215L34 209L22 209Z
          M83 196L113 195L118 208L108 207L97 212L109 212L86 220Z
          M8 222L39 222L57 219L59 226H46L44 224L40 227H9Z
          M84 220L105 223H136V226H102L98 224L97 227H84Z"/>
        <path fill="#42595c" d="M9 221L13 215L29 212L21 217ZM92 215L107 209L102 214ZM23 199L53 201L30 204ZM85 201L116 198L115 202L99 205Z"/>
        <path fill="#9a8767" d="M115 209L133 215L136 222L130 218L118 216L124 215Z"/>

        <!-- Oilskin, high collar and flared storm skirt -->
        <path fill="#516c6b" d="M33 99L25 78L61 87L103 85L108 103L118 136L113 151L125 193
          L91 199L75 197L72 187L63 199L22 197L30 193L2 186L18 168L26 138Z"/>
        <path fill="#1e4044" d="M34 101L28 81L69 105L100 90L110 109L116 135L111 152L122 191
          L91 196H77L72 182L62 196L31 195L36 192L7 185L29 146Z"/>
        <path fill="#122c33" d="M29 122L77 120L90 150L69 158L47 191L55 165L28 187L8 185L23 163Z
          M72 181L78 159L88 158L82 193L91 196L77 196Z"/>
        <path fill="#305255" d="M75 118L100 101L110 132L107 146L90 151Z
          M89 162L108 158L115 186L105 181L108 191L89 194Z"/>
        <path fill="#607675" d="M82 146L88 130L109 114L99 132L94 130L90 141Z"/>
        <path fill="#10252c" d="M27 144Q72 155 113 143L116 158Q79 171 24 160Z"/>
        <path fill="#546761" d="M29 156L69 161L101 159L83 164L62 164Z"/>
        <path fill="#ac9d79" fill-rule="evenodd" d="M69 148L91 147L92 163L69 165ZM73 151L73 161L88 160L87 151Z"/>
        <path fill="#d8c79a" d="M81 154L92 153V156H81Z"/>
        <path fill="#122a30" d="M96 135L109 133L107 139L95 141ZM95 171L111 168L112 174L96 177Z"/>
        <path fill="#ae9871" d="M99 134L104 135L103 139L98 138ZM100 170L105 170L105 174L100 175Z"/>
        <path fill="#ae865c" d="M110 151L114 151L125 193L105 196L120 190Z"/>
      `},{name:`armBack`,pivot:{x:38,y:113},z:2,svg:`
        <!-- Crooked elbow, gloved fist hooked into the belt -->
        <path fill="#607a79" d="M46 95L26 96L14 107L6 138L10 153L31 169L45 164L55 126Z"/>
        <path fill="#203e44" d="M48 99L25 100L17 109L8 139L13 153L30 165L42 160L52 125Z"/>
        <path fill="#31545a" d="M11 134L18 109L26 101L40 100L32 111L18 119L21 121Z"/>
        <path fill="#102a33" d="M9 143L25 133L30 115L42 107L55 123L47 158L28 165L14 154L20 151Z"/>
        <path fill="#416266" d="M13 149L34 125L47 133L30 162Z"/>
        <path fill="#1b363d" d="M20 147L34 130L43 134L29 157Z"/>
        <path fill="#11252c" d="M31 155L43 135L57 133L65 139L63 145L69 151L62 164L48 167Z"/>
        <path fill="#425053" d="M35 152L45 137L57 135L63 139L55 142L47 141L51 145L44 154Z"/>
        <path fill="#303d40" d="M43 156L54 143L61 143L67 151L61 163L49 165Z"/>
        <path fill="#5d6059" d="M49 152L54 145L61 144L65 149L59 147ZM50 158L56 150L65 151L63 154L57 153ZM54 162L58 156L63 156L60 162Z"/>
        <path fill="#baa481" d="M44 137L56 134L61 137L54 137ZM28 138L31 135L34 138L31 141Z"/>
      `},{name:`prop`,pivot:{x:163,y:121},z:3,svg:`
        <defs>
          <radialGradient id="wick-codex-glass" cx=".5" cy=".65" r=".66">
            <stop stop-color="#fff7b0"/>
            <stop offset=".53" stop-color="#ffb52d"/>
            <stop offset="1" stop-color="#cb5519"/>
          </radialGradient>
        </defs>
        <!-- Ring, pierced chimney, eaves -->
        <path fill="#96866b" fill-rule="evenodd" d="M152 15A11 11 0 1 1 174 15A11 11 0 1 1 152 15ZM156 15A7 7 0 1 0 170 15A7 7 0 1 0 156 15Z"/>
        <path fill="#677171" d="M133 39L149 29L148 20L178 20L177 29L193 39L193 44L133 44Z"/>
        <path fill="#142932" d="M135 40L151 30L150 23L177 22L176 30L192 40L189 43H135Z"/>
        <path fill="#3b5356" d="M142 38L153 30L169 30L163 32L160 37Z"/>
        <path fill="#ffbf55" d="M154 25H157V29H154ZM161 25H164V29H161ZM168 25H171V29H168Z"/>
        <path fill="#f2ca80" d="M133 39L149 29L138 39L153 40L133 41ZM152 20L174 20L159 22H149Z"/>

        <!-- Lantern cage and a curling tongue of fire -->
        <path fill="#a88b57" d="M137 42H189L184 84L178 91L168 95V146L172 149L170 156H156L154 149L158 146V95L148 91L142 84Z"/>
        <path fill="#182f35" d="M139 42H187L182 84L177 89L167 94V147L170 150L168 154H157L156 150L160 147V94L149 89L144 84Z"/>
        <path fill="url(#wick-codex-glass)" d="M141 44L185 44L180 81L163 84L146 81Z"/>
        <path fill="#ffdc60" d="M162 84C147 78 148 70 151 62Q152 68 156 68C151 55 166 56 165 45
          C178 58 165 64 174 67L176 60Q184 81 162 84Z"/>
        <path fill="#fffbd1" d="M163 84C151 80 153 73 157 70L160 74Q158 65 167 55C164 70 180 77 163 84Z"/>
        <path fill="#462f25" d="M141 44L145 44L149 82L145 82ZM181 44L185 44L181 82H177Z"/>
        <path fill="#ffe28d" d="M145 44L148 44L150 80ZM176 80L178 44L181 44Z"/>
        <path fill="#8f7750" d="M133 42H136L139 81H135ZM190 42H193L191 81H187Z"/>
        <path fill="#172c32" d="M134 78L163 83L192 78L190 86L163 90L136 86Z"/>
        <path fill="#f7b943" d="M133 77L163 82L193 77V80L163 85L133 80Z"/>
        <path fill="#536264" d="M147 87L163 90L176 88L166 93H159ZM157 148L169 148L165 151H156Z"/>
        <path fill="#e5b86a" d="M148 89L159 93L162 106L158 106L157 95Z"/>
      `},{name:`armFront`,pivot:{x:100,y:116},z:4,svg:`
        <!-- Outstretched sleeve, folded cuff and gauntlet -->
        <path fill="#102832" d="M84 110L98 97L122 111L156 105L154 133L125 146L110 143L94 131Z"/>
        <path fill="#25464b" d="M90 111L101 99L121 112L140 107L146 128L125 137L114 136L102 124Z"/>
        <path fill="#476369" d="M100 103L122 111L137 108L138 115L116 120L119 116Z"/>
        <path fill="#bc925f" d="M108 102L122 110L130 108L131 111L120 112Z"/>
        <path fill="#456267" d="M129 106L147 101L156 134L137 141Z"/>
        <path fill="#193239" d="M131 110L145 105L153 132L139 137Z"/>
        <path fill="#ca9963" d="M128 106L147 101L148 106L137 107L132 115Z"/>
        <path fill="#876f58" d="M145 110L155 104L172 106L179 113L177 130L168 137L151 134Z"/>
        <path fill="#192c31" d="M146 113L158 107L172 108L178 114L176 129L167 136L151 132Z"/>
        <path fill="#465253" d="M163 110L172 108L177 113L175 117L165 116L175 120L175 124L165 123L174 127L170 132L160 127Z"/>
        <path fill="#9d8869" d="M165 117L176 118L175 121L172 119ZM165 124L174 125L173 128Z"/>
        <path fill="#5c5a50" d="M146 111L154 104L166 106L169 112L164 114L157 111L151 121Z"/>
        <path fill="#ffd28a" d="M145 112L154 103L166 105L168 109L155 107ZM169 106L174 107L178 113L172 110Z"/>
      `},{name:`head`,pivot:{x:67,y:99},z:5,svg:`
        <!-- Hair and the shadow under the beard -->
        <path fill="#10252b" d="M33 55L100 50L101 93L108 110L93 126L73 137L77 132L42 141L48 131L24 127L39 111L21 106L35 94L21 91L32 78L24 76Z"/>
        <path fill="#849693" d="M39 50L70 57L55 106L29 103L38 93L24 90L34 76L26 76Z"/>
        <path fill="#4c676b" d="M36 66L58 69L40 92L43 81L28 89Z"/>

        <!-- Weathered face, far cheek and blocky nose -->
        <path fill="#815e50" d="M45 60L88 50L101 62L103 78L97 96L77 108L49 94L41 79Z"/>
        <path fill="#ad7e62" d="M61 72L93 62L101 65L102 79L95 94L68 91L54 80Z"/>
        <path fill="#442f30" d="M48 63L96 56L99 71L89 76L83 74L80 81L62 80L52 75Z"/>
        <path fill="#e9b882" d="M92 78L103 73L100 91L90 93ZM59 84L72 80L78 85L68 90Z"/>
        <path fill="#bc8563" d="M52 76L43 70L36 74L39 85L49 90L54 84Z"/>
        <path fill="#684342" d="M49 78L43 75L40 77L45 84L45 79Z"/>

        <!-- Beard swept back by the gale -->
        <path fill="#829796" d="M47 66L57 64L59 83L69 92L91 92L99 87L106 108L94 119L95 116
          L77 132L78 125L46 137L54 129L28 125L46 115L24 105L39 104L36 99L50 97Z"/>
        <path fill="#b3c1b6" d="M50 68L56 66L60 84L76 98L94 95L100 91L105 108L86 120L89 116
          L62 128L68 121L42 122L58 114L36 107L53 107L45 102L55 99L51 90Z"/>
        <path fill="#e6dfc5" d="M74 111L98 98L103 107L90 115L94 110Q82 118 71 121L79 114L55 117Z"/>
        <path fill="#fff1c6" d="M97 99L102 100L106 108L92 118L101 107L90 110Z"/>
        <path fill="#526d70" d="M51 91L62 96L53 102L59 101L50 106L68 105L62 112L88 103L69 94Z"/>
        <path fill="#392c2d" d="M69 100L87 93L99 97L100 102Q90 99 77 105L72 104L68 100Z"/>
        <path fill="#d9a97b" d="M79 104Q90 99 98 102L91 102L86 104Z"/>

        <!-- Deep-set eyes under two fierce white brows -->
        <path fill="#18252a" d="M58 69L82 73L79 81L67 80ZM87 72L102 66L102 76L92 78Z"/>
        <path fill="#f4dfb1" d="M65 73L79 75L77 79L70 78ZM91 73L101 70L99 75L93 76Z"/>
        <path fill="#162328" d="M71 73H76V79H71ZM95 71H99V76H95Z"/>
        <path fill="#fff6cd" d="M74 75H76V77H74ZM97 72H99V74H97Z"/>
        <path fill="#d5d7c2" d="M51 62L66 62Q71 62 83 72L79 75L62 70L64 68L55 69L58 66ZM88 70L99 61L106 65L89 73Z"/>
        <path fill="#fff0c7" d="M59 63L69 63L82 72L68 66ZM90 70L99 62L104 64Z"/>
        <path fill="#77483e" d="M65 82L72 81L76 82L65 84ZM95 79L103 77L100 80ZM58 77L68 79L60 80ZM61 84L67 80L60 82Z"/>

        <!-- A split moustache and a lit nose plane -->
        <path fill="#e0dfc9" d="M85 87Q70 84 62 94L49 94L58 100L50 102Q68 109 86 96L91 91
          Q105 104 113 94L108 94L102 87Z"/>
        <path fill="#fff1c7" d="M59 96L72 88L85 88L81 92L70 93ZM95 89L102 88L108 95L100 93Z"/>
        <path fill="#78413a" d="M82 69L87 69L109 84L102 92L88 94L78 89Z"/>
        <path fill="#c6875f" d="M83 70L88 72L109 84L102 90L89 91L80 87Z"/>
        <path fill="#ffce8e" d="M87 70L109 83L104 88L94 88L99 84Z"/>
        <path fill="#633433" d="M82 88L87 86L91 90L86 89Z"/>

        <!-- Sloping keeper's cap, visor and a brass four-point glint -->
        <path fill="#657d7d" d="M12 54L19 36L37 31L45 26L78 24L94 33L97 45L92 56L39 67L19 62Z"/>
        <path fill="#213f46" d="M14 54L21 38L41 32L46 28L76 26L92 34L95 45L83 54L36 65L19 61Z"/>
        <path fill="#36595e" d="M15 52L22 39L60 31L40 46L48 42L38 54L20 58Z"/>
        <path fill="#142e36" d="M13 54L29 56L59 44L95 39L94 57L38 68L19 62Z"/>
        <path fill="#71827b" d="M31 56L56 46L92 41L91 44L57 49Z"/>
        <path fill="#0e232b" d="M38 64L72 53L93 48L106 55L102 61L77 65L55 63L38 69Z"/>
        <path fill="#405454" d="M51 60L80 51L93 49L103 55L72 58Z"/>
        <path fill="#ffcc7d" d="M75 24L79 24L94 33L97 45L92 40L91 35ZM80 58L106 54L103 58L98 59Z"/>
        <path fill="#89928a" d="M32 58L45 54L43 57L33 60ZM33 62L41 60L40 62L34 64Z"/>
        <path fill="#ad9874" d="M67 40L77 35L86 39L84 50L76 55L68 51Z"/>
        <path fill="#19313a" d="M69 41L77 37L84 40L82 49L76 53L70 50Z"/>
        <path fill="#f8d797" d="M76 37L78 43L84 44L78 46L76 53L74 46L69 45L74 43Z"/>
      `}]},k=Object.assign({"./keepers/wick.claude.ts":r,"./keepers/wick.codex.ts":D}),A=Object.keys(k).sort().map(e=>k[e].default);function j(e){return[...e.parts].sort((e,t)=>e.z-t.z)}function M(e){return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240" width="200" height="240">${e}</svg>`}function N(e,t={}){let n=j(e).filter(e=>!(t.silhouette&&e.blend===`add`)).map(e=>`<g data-part="${e.name}"${e.blend===`add`?` style="mix-blend-mode:screen"`:``}>${e.svg}</g>`).join(``);if(!t.silhouette)return M(n);let r=`${e.id}-sil`;return M(`<filter id="${r}" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"/></filter><g filter="url(#${r})">${n}</g>`)}function P(e){return`data:image/svg+xml;charset=utf-8,${encodeURIComponent(e)}`}var F=`modulepreload`,I=function(e){return`/prismwatch/`+e},L={},R={},z=function(e){return e.pathname.endsWith(`.css`)},B=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},V=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);r=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var r;t=I(t,n);let i=(r=t,import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)),o=z(i);return B(L,i.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=o?e.styles:e.all,n=o?R[i.href]:void 0;if(!n&&t.has(i.href))return;let r=document.createElement(`link`);if(r.rel=o?`stylesheet`:F,o||(r.as=`script`),r.crossOrigin=``,r.href=i.href,a&&r.setAttribute(`nonce`,a),n&&delete R[i.href],n?.isConnected?n.replaceWith(r):document.head.appendChild(r),o)return new Promise((e,t)=>{let n=a=>{r.removeEventListener(`load`,n),r.removeEventListener(`error`,n),a.type===`error`?(R[i.href]=r,t(Error(`Unable to preload CSS for ${i}`))):e(a)};r.addEventListener(`load`,n),r.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},H=document.querySelector(`#app`),U=e=>String.fromCharCode(65+e),W=A.filter(e=>e.name===`Wick`);H.innerHTML=`
  <h1>Prismwatch</h1>
  <p class="dim">Phase 1 preview. The game comes next.</p>

  <h2>Pick your Wick</h2>
  <p>He is the stubborn old lamplighter you start with. The small pictures show him at game size, and as a plain black shape.</p>
  <div class="duel">${W.map((e,t)=>`
    <figure>
      <div class="big" role="img" aria-label="Wick ${U(t)}, large">${N(e)}</div>
      <div class="small"><span role="img" aria-label="Wick ${U(t)}, game size">${N({...e})}</span><span role="img" aria-label="Wick ${U(t)}, silhouette">${N(e,{silhouette:!0})}</span></div>
      <figcaption><strong>Wick ${U(t)}</strong></figcaption>
    </figure>`).join(``)}
  </div>

  <h2>Try the lamp</h2>
  <p>Hold your thumb on the picture and move it to swing the beam. This checks touch and speed on your phone.</p>
  <div class="bar">
    <button id="speed" type="button">Speed x1</button>
    ${W.map((e,t)=>`<button type="button" data-wick="${t}" aria-pressed="${t===0}">Wick ${U(t)}</button>`).join(``)}
  </div>
  <div class="stage" id="stage"></div>
  <div class="meter" id="meter"><i></i></div>
  <p class="read dim" id="read">Starting…</p>`,H.querySelectorAll(`.small span:first-child svg, .small span:last-child svg`).forEach((e,t)=>{let n=[...e.querySelectorAll(`[id]`)].map(e=>e.id),r=e.outerHTML;for(let e of n)r=r.replaceAll(`id="${e}"`,`id="${e}-s${t}"`).replaceAll(`url(#${e})`,`url(#${e}-s${t})`);e.outerHTML=r});var G=document.querySelector(`#read`),K=e=>{G.textContent=`The lamp could not start on this browser: ${e instanceof Error?e.message:String(e)}`};(async function(){let{startLampTest:e}=await V(async()=>{let{startLampTest:e}=await import(`./lampTest-BUOSC-jR.js`);return{startLampTest:e}},[]),t=document.querySelector(`#stage`);t.addEventListener(`contextmenu`,e=>e.preventDefault());let{scene:r,game:i}=e(t,W),a=document.querySelector(`#speed`);a.addEventListener(`click`,()=>{let e=n[(n.indexOf(r.clock.speed)+1)%n.length];r.clock.speed=e,a.textContent=`Speed x${e}`});let o=[...document.querySelectorAll(`[data-wick]`)];for(let e of o)e.addEventListener(`click`,()=>{r.showWick(Number(e.dataset.wick));for(let t of o)t.setAttribute(`aria-pressed`,String(t===e))});let s=document.querySelector(`#meter`),c=s.querySelector(`i`);i.events.once(`lamp-failed`,K),i.events.once(`lamp-ready`,()=>{document.documentElement.dataset.ready=`true`,i.events.on(`poststep`,()=>{let e=r.status();c.style.transform=`scaleX(${e.meter})`,s.classList.toggle(`empty`,e.empty),s.dataset.aim=e.aim.toFixed(3)}),window.setInterval(()=>{let e=r.status();G.textContent=`${Math.round(e.fps)} frames a second. Game steps: ${Math.round(e.ticksPerSecond)} a second. Skipped: ${e.dropped.toFixed(1)} s.`},500)})})().catch(K);export{P as n,M as r,j as t};