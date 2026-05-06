const heart = document.querySelector('.heart');
const card = document.querySelector('.card');
const box = document.querySelector('#box');

const pageOneBlocks = [
    { text: 'to 卢胤君', className: 'letter-greeting' },
    { text: '愿你在新一岁的日子里，依然有从容向前的勇气。愿你在生活里常收获哪怕小小的幸福，心中永远保有那抹绚丽的亮色。' }
];

const pageTwoBlocks = [
    { text: '"我觉君非池中物，咫尺蛟龙云雨。"接下来的法学考研这段路，虽难免辛苦，但我相信你自有方向，也走得稳当。如果有哪天觉得累了、烦了，也可以来找我说说话，我一直在听~' },
    { text: 'from 韦玮', className: 'right-align' },
    { text: '2026年5月9日', className: 'right-align' }
];

let bookState = {
    currentPage: 1,
    pageTwoTyped: false,
    typing: false
};

heart.addEventListener('click', function () {
    if (window.parent) {
        window.parent.postMessage({ type: 'birthday:setScene', scene: 'letter' }, '*');
    }

    card.classList.add('open');

    setTimeout(function () {
        card.style.opacity = '0';
        box.style.zIndex = '50';
        box.style.opacity = '1';
        renderLetterBook();
    }, 2200);
});

function renderLetterBook() {
    box.innerHTML = [
        '<div class="letter-stage">',
        '  <div class="letter-book" id="letterBook">',
        '    <section class="letter-page letter-page--one">',
        '      <div class="letter-page-inner">',
        '        <div class="letter-page-mark">01</div>',
        '        <div class="letter-page-body" id="pageOneBody"></div>',
        '      </div>',
        '    </section>',
        '    <section class="letter-page letter-page--two">',
        '      <div class="letter-page-inner">',
        '        <div class="letter-page-mark">02</div>',
        '        <div class="letter-page-body" id="pageTwoBody"></div>',
        '      </div>',
        '    </section>',
        '  </div>',
        '  <div class="letter-controls">',
        '    <button type="button" class="letter-nav is-disabled" id="letterPrev" disabled>上一页</button>',
        '    <div class="letter-counter" id="letterCounter">第 1 页 / 共 2 页</div>',
        '    <button type="button" class="letter-nav is-disabled" id="letterNext" disabled>下一页</button>',
        '  </div>',
        '  <div class="letter-cta" id="letterCta"></div>',
        '</div>'
    ].join('');

    const book = document.getElementById('letterBook');
    const pageOneBody = document.getElementById('pageOneBody');
    const pageTwoBody = document.getElementById('pageTwoBody');
    const prevBtn = document.getElementById('letterPrev');
    const nextBtn = document.getElementById('letterNext');
    const counter = document.getElementById('letterCounter');
    const cta = document.getElementById('letterCta');

    prevBtn.addEventListener('click', function () {
        if (bookState.typing || bookState.currentPage === 1) {
            return;
        }

        bookState.currentPage = 1;
        book.classList.remove('is-page-two');
        cta.innerHTML = '';
        updateControls(prevBtn, nextBtn, counter, cta);
    });

    nextBtn.addEventListener('click', function () {
        if (bookState.typing || bookState.currentPage === 2) {
            return;
        }

        bookState.currentPage = 2;
        book.classList.add('is-page-two');
        updateControls(prevBtn, nextBtn, counter, cta);

        if (!bookState.pageTwoTyped) {
            bookState.typing = true;
            setTimeout(function () {
                typeBlocks(pageTwoBody, pageTwoBlocks, function () {
                    bookState.typing = false;
                    bookState.pageTwoTyped = true;
                    updateControls(prevBtn, nextBtn, counter, cta);
                    showBonusButton(cta);
                });
            }, 760);
        } else {
            showBonusButton(cta);
        }
    });

    bookState = {
        currentPage: 1,
        pageTwoTyped: false,
        typing: true
    };

    typeBlocks(pageOneBody, pageOneBlocks, function () {
        bookState.typing = false;
        updateControls(prevBtn, nextBtn, counter, cta);
    });
}

function typeBlocks(target, blocks, done) {
    const rendered = blocks.map(function () { return ''; });
    let blockIndex = 0;
    let charIndex = 0;

    function paint(showCursor) {
        target.innerHTML = blocks.map(function (block, index) {
            const className = block.className ? ' class="' + block.className + '"' : '';
            const cursor = showCursor && index === blockIndex ? '<span class="typing-cursor">|</span>' : '';
            return '<p' + className + '>' + (rendered[index] || '') + cursor + '</p>';
        }).join('');
        target.scrollTop = target.scrollHeight;
    }

    paint(true);

    const timer = setInterval(function () {
        const currentBlock = blocks[blockIndex];

        if (!currentBlock) {
            clearInterval(timer);
            target.innerHTML = blocks.map(function (block, index) {
                const className = block.className ? ' class="' + block.className + '"' : '';
                return '<p' + className + '>' + rendered[index] + '</p>';
            }).join('');
            done();
            return;
        }

        rendered[blockIndex] += currentBlock.text.charAt(charIndex);
        charIndex += 1;
        paint(charIndex < currentBlock.text.length);

        if (charIndex >= currentBlock.text.length) {
            blockIndex += 1;
            charIndex = 0;
        }
    }, 34);
}

function updateControls(prevBtn, nextBtn, counter, cta) {
    counter.textContent = '第 ' + bookState.currentPage + ' 页 / 共 2 页';

    if (bookState.currentPage === 1) {
        prevBtn.disabled = true;
        prevBtn.classList.add('is-disabled');
        nextBtn.disabled = bookState.typing;
        nextBtn.classList.toggle('is-disabled', bookState.typing);
    } else {
        prevBtn.disabled = bookState.typing;
        prevBtn.classList.toggle('is-disabled', bookState.typing);
        nextBtn.disabled = true;
        nextBtn.classList.add('is-disabled');
    }

    if (bookState.currentPage === 1 && cta) {
        cta.innerHTML = '';
    }
}

function showBonusButton(cta) {
    if (!cta || cta.querySelector('.letter-finish-link')) {
        return;
    }

    const btn = document.createElement('a');
    btn.href = 'javascript:void(0);';
    btn.innerText = '去看贺卡';
    btn.className = 'letter-finish-link';

    btn.style.display = 'inline-block';
    btn.style.padding = '13px 42px';
    btn.style.fontSize = '22px';
    btn.style.fontWeight = 'normal';
    btn.style.color = '#fff8ef';
    btn.style.background = 'rgba(94, 57, 38, 0.88)';
    btn.style.borderRadius = '50px';
    btn.style.textDecoration = 'none';
    btn.style.fontFamily = "'HanYiShangWei', cursive";
    btn.style.boxShadow = '0 10px 24px rgba(48, 29, 20, 0.26)';
    btn.style.backdropFilter = 'blur(5px)';
    btn.style.border = '1px solid rgba(255,255,255,0.68)';
    btn.style.transition = 'all 0.3s ease-in-out';
    btn.style.letterSpacing = '2px';
    btn.style.opacity = '0';
    btn.style.transform = 'translateY(12px)';

    btn.addEventListener('mouseover', function () {
        this.style.background = 'rgba(122, 74, 48, 0.96)';
        this.style.transform = 'translateY(-2px) scale(1.03)';
        this.style.boxShadow = '0 14px 28px rgba(48, 29, 20, 0.34)';
    });

    btn.addEventListener('mouseout', function () {
        this.style.background = 'rgba(94, 57, 38, 0.88)';
        this.style.transform = 'translateY(0) scale(1)';
        this.style.boxShadow = '0 10px 24px rgba(48, 29, 20, 0.26)';
    });

    btn.addEventListener('click', function () {
        window.location.href = '贺卡.html?v=' + Date.now();
    });

    cta.appendChild(btn);

    setTimeout(function () {
        btn.style.opacity = '1';
        btn.style.transform = 'translateY(0)';
    }, 120);
}
