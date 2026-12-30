'use strict';
// ---------- 도트 그림: 글자 하나가 한 칸 ----------
const PAL = { k: '#1d1626', y: '#ffd24a', o: '#d9902a', Y: '#fff0a0', r: '#e0483e', b: '#4aa8ff', B: '#2b62b8', c: '#9ff2ff', C: '#4fc3e8', w: '#ffffff', g: '#8a8f9e', G: '#5e6272', d: '#3f4250', m: '#9a5b32', M: '#6d3d22', p: '#c77dff', P: '#7b3fb0', n: '#7be08a', N: '#3aa05a', s: '#f3e3c3', S: '#cfae7d' };
const ART = {
  vase: ['..kkkk..', '..bwbb..', '...BB...', '..bbbb..', '.bwyybB.', 'bbyrryBB', 'bbyrryBB', '.byyyyB.', '..bbBB..', '..BBBB..'],
  crown: ['y...yy...y', 'yy..yy..yo', 'yYyyyyyyyo', 'yYyryybyyo', 'yYyyyyyyyo', 'yyyyyyyyoo', 'oooooooooo'],
  chest: ['.mmmmmmmmmmmm.', 'mmsmmmmmmmmsmM', 'mmsmmmmmmmmsmM', 'yyyyyyYYyyyyyo', 'MMMMMMyoMMMMMM', 'mmsmmmyommmsmM', 'mmsmmmmmmmmsmM', 'mmsmmmmmmmmsmM', 'mmsmmmmmmmmsmM', 'MMMMMMMMMMMMMM'],
  sun: ['....y....', '.y.yyy.y.', '..yYYYy..', '.yYwwYYy.', 'yyYwYYYyy', '.yYYYYoy.', '..yYYoy..', '.y.yyy.y.', '....y....'],
  skull: ['..cccccC..', '.cwwcccCC.', 'cwwccccccC', 'cckkcckkcC', 'cckpcckpcC', 'ccccCccccC', '.cccccccC.', '..cCcCcC..', '..cCcCcC..'],
  idol: ['..yyyyy..', '.yYyyyyo.', '.yryyryo.', '.yyyyyyo.', '..ykkyo..', '...yyo...', '.yyyyyyo.', 'yyoYyyoyo', 'yyoyyyoyo', '.yoyyyoo.', '..yyyyo..', '.yyo.yyo.', '.ooo.ooo.'],
  musicbox: ['..ww.....', '..wbw....', 'yyyyyyyyy', 'yBcBBBcBy', 'yBBcccBBy', 'yBcBBBcBy', 'yyyyyyyyy', '.o.....o.'],
  egg: ['....nnn....', '...nwnnn...', '..nwwnnnN..', '.nnwnnppnN.', '.nnnnnppnN.', 'nnppnnnnnNN', 'nnppnnnnnNN', 'nnnnnnpnnNN', 'nnnnnnnnnNN', '.nnpnnnnNN.', '.nnnnnpNNN.', '..nnnnNNN..', '....NNN....'],
  moai: ['..gggggggggG..', '.gggggggggggG.', '.gggggggggggG.', '.ggggggggggGG.', 'ddddddddddddGG', '.gkkdgggkkdgG.', '.gkkdgggkkdgG.', '.gggdgggddggG.', '.gggdggggdggG.', '.gggdggggdggG.', '.ggdggggggdgG.', '.ggdddddddgGG.', '.ggggggggggGG.', '.ggkkkkkkkgGG.', '.gggdddddggGG.', '.ggggggggggGG.', '..ggggggggGG..', '..ggggggggGG..', '.gggggggggGGG.', 'gggggggggGGGGG']
};
Object.assign(ART, {
  socks: ['.gg......', '.gwg.....', '.gwg.....', '.gwg.....', '.gwgg....', '.gwwwgg..', '.gwwwwwg.', '.grrrrrg.', '..ggggg..'], mitts: ['..ww.w...', '.wwwww.w.', '.wwwwwww.', '.wwwwwww.', '.wwpppww.', '..wpppw..', '..wwwww..', '..rrrrr..', '..rrrrr..'],
  bell: ['...rrr...', '..r...r..', '...yyy...', '..yYyyo..', '..yYyyo..', '.yyyyyyo.', '.ooooooo.', '....k....', '.........'], claw: ['.s..s..s.', '.s..s..s.', '.sS.sS.sS', '.sS.sS.sS', '.mmmmmmm.', '.mMMMMMm.', '.mmmmmmm.', '..mmmmm..', '..MMMMM..'],
  lamp: ['..yyyyy..', '.yyyyyyy.', 'yyyYYYyyy', 'yywwwYYyy', 'yywwwYYoo', 'yyywYYooo', 'ooooooooo', '.........', '.........'], nose: ['.........', '..ppppp..', '.prrrrrp.', '.rrwrrrr.', '.rrrrrrr.', '.rkrrrkr.', '..rrrrr..', 'w.......w', '.w.....w.'],
  wings: ['p.......p', 'pp.....pp', 'ppp.P.ppp', 'pPppPppPp', 'pPpPPPpPp', '.P.PPP.P.', '....P....', '.........', '.........'], fangs: ['.........', 'rrrrrrrrr', 'rkkkkkkkr', 'kwwkkkwwk', 'kwwkkkwwk', '.wk...kw.', '.w.....w.', '.........', '.........'],
  cape: ['..yy.yy..', '.rrryrrr.', '.rrrrrrr.', '.rMrrrMr.', 'rrMrrrMrr', 'rrMrrrMrr', 'rMrrrrrMr', 'rr.rrr.rr', '.........'], drum: ['.yyyyyyy.', 'ysssssssy', 'yyyyyyyyy', 'rwrrwrrwr', 'rrwrrwrrw', 'rwrrwrrwr', 'rrwrrwrrw', 'yyyyyyyyy', '.yyyyyyy.'],
  horn: ['.......gg', '.....ggwg', '..gggwwwg', 'rrgwwwwwg', 'rrgwwwwwg', '..gggwwwg', '..mm.ggwg', '..mm...gg', '.........'], cracker: ['....y.y..', '.....o.y.', '...rrr...', '...rwr...', '...rrr...', '...rwr...', '...rrr...', '...rwr...', '...ggg...'],
  heartpack: ['.........', '.rr...rr.', 'rrrr.rrrr', 'rwrrrrrrr', 'rrrrrrrrr', '.rrrrrrr.', '..rrrrr..', '...rrr...', '....r....'], bombpack: ['....oo...', '....g....', '..ddddd..', '.ddddddd.', '.dwddddd.', '.ddddddd.', '.ddddddd.', '..ddddd..', '.........']
});
