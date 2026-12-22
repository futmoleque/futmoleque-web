import { configure } from '@testing-library/react'

// Com a máquina ocupada (CI, suítes em paralelo), 1 s não basta para uma tela inteira aparecer.
configure({ asyncUtilTimeout: 5000 })
