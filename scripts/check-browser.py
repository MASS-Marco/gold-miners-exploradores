"""QA local com Playwright e Chrome instalado; não usa conta ou perfil pessoal."""
from pathlib import Path
import json
import os
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
shots = ROOT / 'qa' / 'screenshots'
shots.mkdir(parents=True, exist_ok=True)
checks, errors = [], []
url = os.environ.get('GM_QA_URL', 'http://127.0.0.1:4173/').rstrip('/') + '/'
with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome', headless=True)
    context = browser.new_context(viewport={'width': 1440, 'height': 1040}, device_scale_factor=1)
    page = context.new_page()
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(url)
    page.wait_for_function("document.getElementById('agent-tabs').children.length === 3")
    page.wait_for_function("document.getElementById('offline-status').textContent.includes('Offline pronto')")
    page.wait_for_function('!!navigator.serviceWorker.controller')
    checks.append('Primeiro carregamento, tres agentes e cache offline pronto')
    page.get_by_role('button', name='Avançar 1 passo', exact=True).click()
    assert page.locator('#stat-tick').inner_text().startswith('1')
    page.reload()
    assert page.locator('#stat-tick').inner_text().startswith('1')
    checks.append('Passo manual e restauracao por recarregamento')
    page.locator('#agent-tabs button').nth(1).click()
    assert page.locator('#agent-name').inner_text() == 'Téo'
    page.locator('#see-memory').click()
    assert page.locator('#vision').input_value() == 'agent'
    checks.append('Selecao de agente e visao da memoria')
    page.locator('#vision').select_option('world')
    page.evaluate("() => { for(let i=0;i<17;i++) document.getElementById('step').click(); }")
    page.screenshot(path=str(shots / 'desktop-exploradores.png'), full_page=True)
    page.locator('#cooperate').uncheck()
    assert page.locator('#stat-tick').inner_text().startswith('0')
    assert 'individual' in page.locator('#agent-role').inner_text()
    page.locator('#cooperate').check()
    page.locator('#speed').select_option('120')
    page.locator('#play').click()
    page.wait_for_function("parseInt(document.getElementById('stat-tick').textContent) >= 3")
    page.locator('#play').click()
    tick = page.locator('#stat-tick').inner_text()
    page.wait_for_timeout(250)
    assert page.locator('#stat-tick').inner_text() == tick
    checks.append('Troca de estrategia reinicia; reproducao, ritmo e pausa funcionam')
    page.locator('#mode-advanced').click()
    page.wait_for_function("document.body.dataset.mode === 'advanced'")
    assert page.locator('#agent-tabs button').count() == 6
    assert page.locator('#advanced-settings').is_visible()
    page.locator('#seed').fill('pesquisa-2026')
    page.locator('#failure').select_option('0.1')
    page.locator('#radius').select_option('2')
    page.locator('#apply').click()
    page.evaluate("() => { for(let i=0;i<25;i++) document.getElementById('step').click(); }")
    assert page.locator('#stat-tick').inner_text().startswith('25')
    with page.expect_download() as download_info:
        page.locator('#export').click()
    download = download_info.value
    payload = json.loads(Path(download.path()).read_text(encoding='utf-8'))
    assert payload['config']['seed'] == 'pesquisa-2026'
    assert len(payload['trace']) == 25
    checks.append('Nivel avancado, configuracao aplicada e exportacao JSON valida')
    page.locator('#compare').click()
    page.wait_for_function("document.querySelectorAll('#comparison tbody tr').length === 3", timeout=30000)
    assert not page.locator('#compare').is_disabled()
    checks.append('Comparacao de seis partidas executada em Web Worker')
    page.screenshot(path=str(shots / 'desktop-laboratorio.png'), full_page=True)
    context.set_offline(True)
    page.reload()
    page.wait_for_function("document.getElementById('agent-tabs').children.length === 6")
    assert page.locator('#stat-tick').inner_text().startswith('25')
    page.locator('#step').click()
    assert page.locator('#stat-tick').inner_text().startswith('26')
    page.goto(url + 'manual.html')
    assert page.get_by_role('heading', name='Manual de exploração', exact=True).is_visible()
    page.goto(url + 'analise.html')
    assert page.get_by_role('heading', name='Gold Miners em outras tecnologias', exact=True).is_visible()
    page.goto(url + 'apresentacao.html')
    assert page.get_by_role('heading', name='Roteiro de demonstração e discussão', exact=True).is_visible()
    for route, title in [('manual', 'Manual de exploração'), ('analise', 'Gold Miners em outras tecnologias'), ('apresentacao', 'Roteiro de demonstração e discussão')]:
        page.goto(url + route)
        assert page.get_by_role('heading', name=title, exact=True).is_visible()
    checks.append('Jogo, manual, analise e roteiro abrem offline; simular continua funcionando')
    context.set_offline(False)
    page.goto(url)
    page.locator('#mode-kids').click()
    page.wait_for_function("document.body.dataset.mode === 'kids'")
    assert page.locator('#stat-tick').inner_text() == tick
    checks.append('Alternar os niveis preserva separadamente as duas partidas')
    page.locator('#restart').click()
    page.locator('#discovery-trail summary').click()
    page.locator('#guide-start').click()
    assert page.locator('#stat-tick').inner_text().startswith('3')
    assert page.locator('#vision').input_value() == 'agent'
    assert 'Concluída' in page.locator('#discovery-status-1').inner_text()
    page.locator('#share').click()
    assert 'nivel=exploradores' in page.locator('#share-kids').input_value()
    assert 'nivel=laboratorio' in page.locator('#share-advanced').input_value()
    page.get_by_role('button', name='Concluir', exact=True).click()
    checks.append('Trilha guiada e links de compartilhamento para os dois niveis')
    page.locator('[data-answer="no"]').click()
    assert 'Isso!' in page.locator('#quiz-feedback').inner_text()
    checks.append('Pergunta didatica oferece resposta explicada')
    for width in [360, 390, 768]:
        page.set_viewport_size({'width': width, 'height': 844})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), f'overflow em {width}'
        page.screenshot(path=str(shots / f'responsivo-{width}.png'), full_page=True)
        page.goto(url + 'manual.html')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), f'manual overflow em {width}'
        page.goto(url)
    checks.append('Layouts 360px, 390px e 768px e manual sem rolagem horizontal global')
    page.goto(url + '?nivel=laboratorio')
    page.wait_for_function("document.body.dataset.mode === 'advanced'")
    assert page.locator('#stat-tick').inner_text().startswith('26')
    page.goto(url + '?nivel=exploradores')
    page.wait_for_function("document.body.dataset.mode === 'kids'")
    assert page.locator('#stat-tick').inner_text().startswith('3')
    checks.append('Links diretos prevalecem sobre o nivel anterior sem apagar partidas')
    assert not errors, errors
    checks.append('Nenhum erro JavaScript nao tratado no navegador')
    browser.close()
result = {'browser': 'Chrome headless via Playwright, perfil temporario', 'url': url, 'checks': checks, 'errors': errors}
(ROOT / 'qa' / 'browser-results.json').write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps(result, ensure_ascii=True, indent=2))
