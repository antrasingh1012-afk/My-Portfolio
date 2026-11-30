(() => {
  const display = document.querySelector('#calc-display')
  if (display) {
    let shown = '0'
    let previous = null
    let operator = null
    let startFresh = false
    const update = (value) => { shown = value; display.textContent = value }
    document.querySelector('.calc-buttons').addEventListener('click', (event) => {
      const button = event.target.closest('button[data-calc]')
      if (!button) return
      const action = button.dataset.calc
      const value = button.dataset.value
      if (action === 'clear') { previous = null; operator = null; startFresh = false; update('0'); return }
      if (action === 'digit') { update(startFresh || shown === '0' || shown === 'Error' ? value : shown + value); startFresh = false; return }
      if (action === 'decimal') { if (startFresh || shown === 'Error') { update('0.'); startFresh = false } else if (!shown.includes('.')) update(shown + '.'); return }
      if (action === 'sign') { if (shown !== '0' && shown !== 'Error') update(String(Number(shown) * -1)); return }
      if (action === 'percent') { if (shown !== 'Error') update(String(Number(shown) / 100)); return }
      if (action === 'operator') { previous = Number(shown); operator = value; startFresh = true; return }
      if (action === 'equals' && operator && previous !== null) {
        const current = Number(shown)
        const result = operator === '+' ? previous + current : operator === '−' ? previous - current : operator === '×' ? previous * current : current === 0 ? NaN : previous / current
        update(Number.isFinite(result) ? String(Number(result.toFixed(8))) : 'Error')
        previous = null; operator = null; startFresh = true
      }
    })
  }

  const prices = { 'Butter Biscuits': 120, 'Choco Chip Cookies': 160, 'Vanilla Tea Cake': 240, 'Butter Croissants': 190 }
  const basket = Object.fromEntries(Object.keys(prices).map((item) => [item, 0]))
  document.querySelectorAll('[data-add]').forEach((button) => button.addEventListener('click', () => {
    basket[button.dataset.add] += 1
    const count = Object.values(basket).reduce((sum, quantity) => sum + quantity, 0)
    const total = Object.entries(basket).reduce((sum, [name, quantity]) => sum + prices[name] * quantity, 0)
    document.querySelector('#cart-count').textContent = String(count)
    document.querySelector('#cart-total').textContent = `₹${total}`
    document.querySelector('#cart-message').textContent = `${button.dataset.add} added to your bag. Lovely choice!`
  }))

  const idInputs = { name: '#id-name', course: '#id-course', year: '#id-year' }
  document.querySelector('#id-form')?.addEventListener('input', (event) => {
    const input = event.target
    if (!input.name || !idInputs[input.name]) return
    document.querySelector(idInputs[input.name]).textContent = input.value.trim() || (input.name === 'name' ? 'Student Name' : input.name === 'course' ? 'Course' : 'Year / programme')
  })
  const photoInput = document.querySelector('#student-photo')
  const idPhoto = document.querySelector('#id-photo')
  const photoStatus = document.querySelector('#student-photo-status')
  let selectedPhotoUrl = null
  photoInput?.addEventListener('change', () => {
    const file = photoInput.files?.[0]
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      photoInput.value = ''
      photoStatus.textContent = 'Please choose a JPG, PNG, or WebP image.'
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      photoInput.value = ''
      photoStatus.textContent = 'That image is too large. Choose a photo under 5 MB.'
      return
    }
    const nextPhotoUrl = URL.createObjectURL(file)
    if (selectedPhotoUrl) URL.revokeObjectURL(selectedPhotoUrl)
    selectedPhotoUrl = nextPhotoUrl
    idPhoto.src = nextPhotoUrl
    photoStatus.textContent = `${file.name} is ready for your card.`
  })
  document.querySelector('#print-card')?.addEventListener('click', () => window.print())

  const cells = [...document.querySelectorAll('[data-cell]')]
  if (cells.length) {
    const winningLines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]
    let board = Array(9).fill('')
    let turn = 'X'
    let finished = false
    const status = document.querySelector('#ttt-status')
    const play = (cell, index) => {
      if (board[index] || finished) return
      board[index] = turn
      cell.textContent = turn
      cell.disabled = true
      cell.setAttribute('aria-label', `Row ${Math.floor(index / 3) + 1}, column ${(index % 3) + 1}, ${turn}`)
      const won = winningLines.some(([a,b,c]) => board[a] && board[a] === board[b] && board[a] === board[c])
      if (won) { status.textContent = `${turn} wins this round!`; finished = true; return }
      if (board.every(Boolean)) { status.textContent = "It's a draw!"; finished = true; return }
      turn = turn === 'X' ? 'O' : 'X'
      status.textContent = `${turn}'s turn`
    }
    cells.forEach((cell, index) => cell.addEventListener('click', () => play(cell, index)))
    document.querySelector('#ttt-reset')?.addEventListener('click', () => {
      board = Array(9).fill(''); turn = 'X'; finished = false; status.textContent = "X's turn"
      cells.forEach((cell, index) => { cell.textContent = ''; cell.disabled = false; cell.setAttribute('aria-label', `Row ${Math.floor(index / 3) + 1}, column ${(index % 3) + 1}, empty`) })
    })
  }

  const score = { you: 0, computer: 0, draws: 0 }
  const moves = ['Rock', 'Paper', 'Scissors']
  const announceScore = () => {
    document.querySelector('#rps-you').textContent = String(score.you)
    document.querySelector('#rps-computer').textContent = String(score.computer)
    document.querySelector('#rps-draws').textContent = String(score.draws)
  }
  document.querySelectorAll('[data-move]').forEach((button) => button.addEventListener('click', () => {
    const you = button.dataset.move
    const computer = moves[Math.floor(Math.random() * moves.length)]
    if (you === computer) { score.draws += 1; document.querySelector('#rps-result').textContent = `A draw — you both chose ${you}.` }
    else if ((you === 'Rock' && computer === 'Scissors') || (you === 'Paper' && computer === 'Rock') || (you === 'Scissors' && computer === 'Paper')) { score.you += 1; document.querySelector('#rps-result').textContent = `You win! ${you} beats ${computer}.` }
    else { score.computer += 1; document.querySelector('#rps-result').textContent = `Computer wins — ${computer} beats ${you}.` }
    announceScore()
  }))
  document.querySelector('#rps-reset')?.addEventListener('click', () => {
    score.you = 0; score.computer = 0; score.draws = 0; announceScore()
    document.querySelector('#rps-result').textContent = 'Choose your move to play!'
  })
})()
