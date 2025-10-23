import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import { Produto, VendaComProduto, Compra, Categoria } from './types'
import { SecaoVendas } from './components/SecaoVendas'
import { SecaoCompras } from './components/SecaoCompras'

type Secao = 'vendas' | 'compras'

function App() {
  const [produtos, setProdutos] = useState<Produto[]>([])
  const [vendas, setVendas] = useState<VendaComProduto[]>([])
  const [compras, setCompras] = useState<Compra[]>([])
  const [loading, setLoading] = useState(true)
  const [secaoAtiva, setSecaoAtiva] = useState<Secao>('vendas')
  
  // Formulario de venda
  const [categoriaFiltro, setCategoriaFiltro] = useState<Categoria>('Todas')
  const [produtoSelecionado, setProdutoSelecionado] = useState<number | null>(null)
  const [quantidade, setQuantidade] = useState<number>(1)
  const [nomeCliente, setNomeCliente] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [mensagem, setMensagem] = useState('')
  
  // Formulario de compra
  const [nomeItem, setNomeItem] = useState('')
  const [valorTotalCompra, setValorTotalCompra] = useState<number>(0)
  const [nomeFornecedor, setNomeFornecedor] = useState('')
  const [submittingCompra, setSubmittingCompra] = useState(false)
  const [mensagemCompra, setMensagemCompra] = useState('')
  
  // Filtros de historico vendas
  const [dataInicioVendas, setDataInicioVendas] = useState('')
  const [dataFimVendas, setDataFimVendas] = useState('')
  const [categoriaHistorico, setCategoriaHistorico] = useState<Categoria>('Todas')
  
  // Filtros de historico compras
  const [dataInicioCompras, setDataInicioCompras] = useState('')
  const [dataFimCompras, setDataFimCompras] = useState('')
  
  const categorias: Categoria[] = ['Todas', 'Armas de Fogo', 'Armas Brancas', 'Municoes', 'Equipamentos', 'Recursos']

  useEffect(() => {
    carregarDados()
  }, [])

  const carregarDados = async () => {
    try {
      setLoading(true)
      await Promise.all([carregarProdutos(), carregarVendas(), carregarCompras()])
    } catch (error) {
      console.error('Erro ao carregar dados:', error)
    } finally {
      setLoading(false)
    }
  }

  const carregarProdutos = async () => {
    const { data, error } = await supabase
      .from('produtos')
      .select('*')
      .order('categoria', { ascending: true })
      .order('nome', { ascending: true })

    if (error) {
      console.error('Erro ao carregar produtos:', error)
      return
    }
    setProdutos(data || [])
  }

  const carregarVendas = async () => {
    const { data: vendasData, error: vendasError } = await supabase
      .from('vendas')
      .select('*')
      .order('data_venda', { ascending: false })

    if (vendasError) {
      console.error('Erro ao carregar vendas:', vendasError)
      return
    }

    if (vendasData && vendasData.length > 0) {
      const produtoIds = [...new Set(vendasData.map(v => v.produto_id))]
      const { data: produtosData } = await supabase
        .from('produtos')
        .select('id, nome, preco')
        .in('id', produtoIds)

      const vendasComProduto: VendaComProduto[] = vendasData.map(venda => {
        const produto = produtosData?.find(p => p.id === venda.produto_id)
        return {
          ...venda,
          produto_nome: produto?.nome || 'Desconhecido',
          produto_preco: produto?.preco || 0
        }
      })

      setVendas(vendasComProduto)
    } else {
      setVendas([])
    }
  }

  const carregarCompras = async () => {
    const { data, error } = await supabase
      .from('compras')
      .select('*')
      .order('data_compra', { ascending: false })

    if (error) {
      console.error('Erro ao carregar compras:', error)
      return
    }
    setCompras(data || [])
  }

  const handleSubmitVenda = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!produtoSelecionado || quantidade <= 0 || !nomeCliente.trim()) {
      setMensagem('Por favor, preencha todos os campos corretamente')
      return
    }

    setSubmitting(true)
    setMensagem('')

    try {
      const produto = produtos.find(p => p.id === produtoSelecionado)
      if (!produto) return

      const valorTotal = produto.preco * quantidade

      const { error } = await supabase
        .from('vendas')
        .insert([{
          produto_id: produtoSelecionado,
          quantidade,
          valor_total: valorTotal,
          nome_cliente: nomeCliente.trim()
        }])

      if (error) throw error

      setMensagem('Venda registrada com sucesso!')
      setProdutoSelecionado(null)
      setQuantidade(1)
      setNomeCliente('')
      setCategoriaFiltro('Todas')
      
      await carregarVendas()
    } catch (error) {
      console.error('Erro ao registrar venda:', error)
      setMensagem('Erro ao registrar venda')
    } finally {
      setSubmitting(false)
      setTimeout(() => setMensagem(''), 3000)
    }
  }

  const handleDeletarVenda = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir esta venda?')) {
      return
    }

    try {
      const { error } = await supabase
        .from('vendas')
        .delete()
        .eq('id', id)

      if (error) throw error

      await carregarVendas()
      setMensagem('Venda excluida com sucesso!')
      setTimeout(() => setMensagem(''), 3000)
    } catch (error) {
      console.error('Erro ao deletar venda:', error)
      setMensagem('Erro ao excluir venda')
      setTimeout(() => setMensagem(''), 3000)
    }
  }

  const handleSubmitCompra = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!nomeItem.trim() || valorTotalCompra <= 0 || !nomeFornecedor.trim()) {
      setMensagemCompra('Por favor, preencha todos os campos corretamente')
      return
    }

    setSubmittingCompra(true)
    setMensagemCompra('')

    try {
      const { error } = await supabase
        .from('compras')
        .insert([{
          nome_item: nomeItem.trim(),
          valor_unitario: valorTotalCompra,
          quantidade: 1,
          valor_total: valorTotalCompra,
          nome_fornecedor: nomeFornecedor.trim()
        }])

      if (error) throw error

      setMensagemCompra('Compra registrada com sucesso!')
      setNomeItem('')
      setValorTotalCompra(0)
      setNomeFornecedor('')
      
      await carregarCompras()
    } catch (error) {
      console.error('Erro ao registrar compra:', error)
      setMensagemCompra('Erro ao registrar compra')
    } finally {
      setSubmittingCompra(false)
      setTimeout(() => setMensagemCompra(''), 3000)
    }
  }

  const handleDeletarCompra = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir esta compra?')) {
      return
    }

    try {
      const { error } = await supabase
        .from('compras')
        .delete()
        .eq('id', id)

      if (error) throw error

      await carregarCompras()
      setMensagemCompra('Compra excluida com sucesso!')
      setTimeout(() => setMensagemCompra(''), 3000)
    } catch (error) {
      console.error('Erro ao deletar compra:', error)
      setMensagemCompra('Erro ao excluir compra')
      setTimeout(() => setMensagemCompra(''), 3000)
    }
  }

  const vendasFiltradas = vendas.filter(venda => {
    let passa = true
    
    if (dataInicioVendas) {
      passa = passa && new Date(venda.data_venda) >= new Date(dataInicioVendas)
    }
    
    if (dataFimVendas) {
      const dataFimAjustada = new Date(dataFimVendas)
      dataFimAjustada.setHours(23, 59, 59, 999)
      passa = passa && new Date(venda.data_venda) <= dataFimAjustada
    }
    
    if (categoriaHistorico !== 'Todas') {
      const produto = produtos.find(p => p.id === venda.produto_id)
      passa = passa && produto?.categoria === categoriaHistorico
    }
    
    return passa
  })

  const comprasFiltradas = compras.filter(compra => {
    let passa = true
    
    if (dataInicioCompras) {
      passa = passa && new Date(compra.data_compra) >= new Date(dataInicioCompras)
    }
    
    if (dataFimCompras) {
      const dataFimAjustada = new Date(dataFimCompras)
      dataFimAjustada.setHours(23, 59, 59, 999)
      passa = passa && new Date(compra.data_compra) <= dataFimAjustada
    }
    
    return passa
  })

  const formatarMoeda = (valor: number) => {
    return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
  }

  const formatarData = (data: string) => {
    return new Date(data).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="text-neutral-600 text-lg">Carregando...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="max-w-7xl mx-auto px-8 py-8">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-neutral-900">Sistema de Gerenciamento</h1>
          <p className="text-neutral-600 mt-2">Registre e acompanhe suas vendas e compras em tempo real</p>
        </header>

        {/* Tabs de Navegacao */}
        <div className="bg-white border border-neutral-200 rounded-lg p-2 mb-8 flex gap-2">
          <button
            onClick={() => setSecaoAtiva('vendas')}
            className={`flex-1 h-10 px-5 text-sm font-medium rounded-md transition-all duration-150 ${
              secaoAtiva === 'vendas'
                ? 'bg-primary-500 text-white'
                : 'bg-transparent text-neutral-600 hover:bg-neutral-100'
            }`}
          >
            Vendas
          </button>
          <button
            onClick={() => setSecaoAtiva('compras')}
            className={`flex-1 h-10 px-5 text-sm font-medium rounded-md transition-all duration-150 ${
              secaoAtiva === 'compras'
                ? 'bg-primary-500 text-white'
                : 'bg-transparent text-neutral-600 hover:bg-neutral-100'
            }`}
          >
            Compras
          </button>
        </div>

        {secaoAtiva === 'vendas' ? (
          <SecaoVendas
            produtos={produtos}
            vendas={vendas}
            vendasFiltradas={vendasFiltradas}
            categorias={categorias}
            categoriaFiltro={categoriaFiltro}
            setCategoriaFiltro={setCategoriaFiltro}
            produtoSelecionado={produtoSelecionado}
            setProdutoSelecionado={setProdutoSelecionado}
            quantidade={quantidade}
            setQuantidade={setQuantidade}
            nomeCliente={nomeCliente}
            setNomeCliente={setNomeCliente}
            submitting={submitting}
            mensagem={mensagem}
            dataInicio={dataInicioVendas}
            setDataInicio={setDataInicioVendas}
            dataFim={dataFimVendas}
            setDataFim={setDataFimVendas}
            categoriaHistorico={categoriaHistorico}
            setCategoriaHistorico={setCategoriaHistorico}
            onSubmitVenda={handleSubmitVenda}
            onDeletarVenda={handleDeletarVenda}
            formatarMoeda={formatarMoeda}
            formatarData={formatarData}
          />
        ) : (
          <SecaoCompras
            compras={compras}
            comprasFiltradas={comprasFiltradas}
            nomeItem={nomeItem}
            setNomeItem={setNomeItem}
            valorTotal={valorTotalCompra}
            setValorTotal={setValorTotalCompra}
            nomeFornecedor={nomeFornecedor}
            setNomeFornecedor={setNomeFornecedor}
            submitting={submittingCompra}
            mensagem={mensagemCompra}
            dataInicio={dataInicioCompras}
            setDataInicio={setDataInicioCompras}
            dataFim={dataFimCompras}
            setDataFim={setDataFimCompras}
            onSubmitCompra={handleSubmitCompra}
            onDeletarCompra={handleDeletarCompra}
            formatarMoeda={formatarMoeda}
            formatarData={formatarData}
          />
        )}
      </div>
    </div>
  )
}

export default App
