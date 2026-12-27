// Equal temperament with A4 = 440 Hz. Ignore inaudibly low / high rates.
function nearestNoteName(f) {
  f=Number(f);
  if (!Number.isFinite(f)||f<20||f>20000) return '';
  const midi=Math.round(69+12*Math.log2(f/440));
  const names=['ド','ド♯','レ','レ♯','ミ','ファ','ファ♯','ソ','ソ♯','ラ','ラ♯','シ'];
  return names[((midi%12)+12)%12]+(Math.floor(midi/12)-1);
}
function hzWithNote(f, displayed) {
  const note=nearestNoteName(f);
  return String(displayed ?? f)+' Hz'+(note?'（'+note+'）':'');
}
function pitchNoteMarkup(f) {
  const note=nearestNoteName(f);
  return note?'<small class="pitch-note">近い音：'+note+'</small>':'';
}
