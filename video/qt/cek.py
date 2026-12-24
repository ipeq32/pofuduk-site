"""AI Usage's own panel and window, drawn with its sample data (DemoService) and saved frame by frame.
The app's motion runs MOTION times slower while frames are grabbed, so 60 fps footage stays exact.
  python3 qt/cek.py <out> [scale]"""
import os, sys, tempfile, time, json
from pathlib import Path

def tz():
    """a time zone in which it is 14.32 now, so the clock times on screen are daytime ones"""
    now = time.gmtime(); ahead = (14 * 3600 + 32 * 60 + 2 - (round(1.5 * MOTION) if os.environ.get('SADECE') == 'pencere' else 0) - now.tm_hour * 3600 - now.tm_min * 60 - now.tm_sec) % 86400
    if ahead > 50400: ahead -= 86400
    sign = '-' if ahead >= 0 else '+'; a = abs(ahead)
    return f'FLM{sign}{a // 3600}:{a // 60 % 60:02d}:{a % 60:02d}'

MOTION = float(os.environ.get('YAVAS', '40')); DIL = os.environ.get('DIL', 'tr')      # DIL=en: the English interface
OUT = Path(sys.argv[1]); SCALE = sys.argv[2] if len(sys.argv) > 2 else '3'
os.environ.update(QT_QPA_PLATFORM='offscreen', QT_SCALE_FACTOR=SCALE, QT_QUICK_BACKEND='software', AI_USAGE_MOTION=str(MOTION), LANG='en_US.UTF-8' if DIL == 'en' else 'tr_TR.UTF-8',
                  TZ=tz())
time.tzset()
sys.path.insert(0, str(Path(__file__).resolve().parents[3] / 'ai-usage'))
sys.dont_write_bytecode = True
from PySide6.QtCore import QEventLoop, QObject, QPointF, QRect, QTimer, QSize
from PySide6.QtGui import QPainter
from PySide6.QtQuickControls2 import QQuickStyle
from PySide6.QtWidgets import QApplication
QQuickStyle.setStyle('Basic')
app = QApplication(['ai-usage'])
from ai_usage import gui
from ai_usage.demo import DemoService

def wait(ms):
    loop = QEventLoop(); QTimer.singleShot(int(ms), loop.quit); loop.exec()

CLEAN = None        # (image, end of the header, start of the footer), in pixels
def shot(view, path):
    """one frame. The software renderer doesn't clip icons that scroll under the header and the
    footer, so those two strips always come from a frame in which nothing is scrolled"""
    img = view.grab().toImage()
    if CLEAN:
        clean, top, bottom = CLEAN; img.setDevicePixelRatio(1); p = QPainter(img)
        for y, h in ((0, top), (bottom, img.height() - bottom)): p.drawImage(QRect(0, y, img.width(), h), clean, QRect(0, y, img.width(), h))
        p.end()
    img.save(str(path), None, 80)

def roll(view, name, seconds, start=None):
    """seconds of film at 60 fps; start() sets the motion off"""
    folder = OUT / name; folder.mkdir(parents=True, exist_ok=True)
    if start: start()
    t0 = time.monotonic(); late = worst = 0
    for i in range(round(seconds * 60)):
        due = t0 + i / 60 * MOTION
        left = due - time.monotonic()
        if left > 0: wait(left * 1000)
        elif -left > late: late, worst = -left, i
        shot(view, folder / f'{i:04d}.png')
    print(name, 'en geç kare', round(late * 1000 / MOTION, 1), 'ms (film), kare', worst, flush=True)

with tempfile.TemporaryDirectory() as tmp:
    service = DemoService(Path(tmp))
    service.cfg.update(theme='dark', language=DIL, lang=DIL, tab='limits' if os.environ.get('SADECE', 'panel').startswith('panel') else 'tokens')
    backend = gui.Backend(service, True)
    backend.font = ''
    backend.dark = True
    backend.refresh(); wait(1500)
    st = json.loads(backend.stateJson)
    print('dil', st.get('locale'), 'ikon', backend.icon, 'demo', st['status'].get('demo'))
    if os.environ.get('SADECE') == 'boy':       # whole pages, to see what there is
        OUT.mkdir(parents=True, exist_ok=True)
        for tab, w, h in (('limits', 440, 1500), ('tokens', 980, 1700)):
            v = gui.quick(backend, w < 500); v.rootObject().setProperty('tab', tab); v.resize(QSize(w, h)); v.show(); wait(1300 * MOTION / 1)
            v.grab().toImage().save(str(OUT / f'{tab}.png'))
        sys.exit()
    def repaint(view, i):
        from PySide6.QtGui import QColor
        view.setClearColor(QColor('#07080a' if i % 2 else '#07080b')); view.rootObject().setProperty('color', QColor('#07080a' if i % 2 else '#07080b'))

    def settle(view):
        """stop the page's own clock (the times on screen stay the same in every take) and keep a clean frame"""
        global CLEAN
        for t in view.rootObject().findChildren(QObject):
            if 'QQmlTimer' in t.metaObject().className(): t.setProperty('running', False)
        page = flick(view); page.setProperty('contentY', 0); repaint(view, 1); wait(50)
        clean = view.grab().toImage(); k = clean.devicePixelRatio(); clean.setDevicePixelRatio(1)
        top = page.mapToItem(view.rootObject(), QPointF(0, 0)).y()
        CLEAN = clean, round(top * k), round((top + page.height()) * k)
        print('sayfa', top, page.height(), flush=True)

    def flick(view):
        """the visible page's scroll area"""
        found = [i for i in walk(view.rootObject()) if i.metaObject().className().startswith(('LimitsView', 'TokensView')) and i.isVisible()]
        return found[0]

    def walk(item):
        for child in item.childItems():
            yield child
            yield from walk(child)

    def scroll(view, name, seconds, to, start=0):
        """an exact scroll: each frame sets the position itself, no clock involved"""
        folder = OUT / name; folder.mkdir(parents=True, exist_ok=True)
        page, n = flick(view), round(seconds * 60)
        end = min(to, page.property('contentHeight') - page.height())
        for i in range(n):
            k = (i + 1) / n
            k = 4 * k ** 3 if k < .5 else 1 - (-2 * k + 2) ** 3 / 2
            page.setProperty('contentY', start + (end - start) * k); repaint(view, i); wait(5)
            shot(view, folder / f'{i:04d}.png')
        print(name, 'kaydırma', round(end), flush=True)

    take = os.environ.get('SADECE', 'panel')
    W = QSize(640, 560)          # a small window: its text stays readable in the film
    if take.startswith('panel'):
        v = gui.quick(backend, True); v.resize(QSize(440, 660)); v.show(); wait(400)
    else:
        v = gui.quick(backend, False); v.resize(QSize(640, 1500) if take == 'pencere-boy' else W); v.show(); wait(400)
    if take == 'pencere-boy':
        wait(1500 * MOTION); OUT.mkdir(parents=True, exist_ok=True); v.grab().toImage().save(str(OUT / 'pencere-boy.png')); sys.exit()
    TOP, END = 76, 716           # where the page stands during the first take; where the scroll goes
    if take != 'panel': wait(1500 * MOTION)
    settle(v)
    if take == 'panel': CLEAN = None        # nothing scrolls here, and the page is still sliding into place
    if take == 'pencere': flick(v).setProperty('contentY', TOP)
    if take.endswith('-in'): scroll(v, take, 1.2, *((9999,) if take == 'panel-in' else (END, TOP)))
    else: roll(v, take, 1.25, lambda: gui.intro(v))
