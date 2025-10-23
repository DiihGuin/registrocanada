interface FormularioCompraProps {
  nomeItem: string
  setNomeItem: (nome: string) => void
  valorTotal: number
  setValorTotal: (valor: number) => void
  nomeFornecedor: string
  setNomeFornecedor: (nome: string) => void
  submitting: boolean
  mensagem: string
  onSubmit: (e: React.FormEvent) => void
  formatarMoeda: (valor: number) => string
}

export function FormularioCompra({
  nomeItem,
  setNomeItem,
  valorTotal,
  setValorTotal,
  nomeFornecedor,
  setNomeFornecedor,
  submitting,
  mensagem,
  onSubmit,
  formatarMoeda
}: FormularioCompraProps) {
  return (
    <div className="bg-white border border-neutral-200 rounded-lg p-6 shadow-sm mb-8">
      <h2 className="text-xl font-semibold text-neutral-900 mb-6">Registrar Nova Compra</h2>
      
      <form onSubmit={onSubmit} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div>
            <label className="block text-sm font-medium text-neutral-900 mb-2">
              Nome do Item
            </label>
            <input
              type="text"
              value={nomeItem}
              onChange={(e) => setNomeItem(e.target.value)}
              className="w-full h-10 px-4 bg-neutral-100 border border-neutral-200 rounded-md text-base text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Digite o nome do item"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-900 mb-2">
              Valor Total
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={valorTotal || ''}
              onChange={(e) => setValorTotal(Number(e.target.value))}
              className="w-full h-10 px-4 bg-neutral-100 border border-neutral-200 rounded-md text-base text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="0.00"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-900 mb-2">
              Nome do Fornecedor
            </label>
            <input
              type="text"
              value={nomeFornecedor}
              onChange={(e) => setNomeFornecedor(e.target.value)}
              className="w-full h-10 px-4 bg-neutral-100 border border-neutral-200 rounded-md text-base text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Digite o nome do fornecedor"
              required
            />
          </div>
        </div>

        {valorTotal > 0 && (
          <div className="bg-neutral-50 border border-neutral-200 rounded-md p-4">
            <p className="text-base text-neutral-900">
              Valor total da compra: <span className="text-xl font-bold text-primary-500">{formatarMoeda(valorTotal)}</span>
            </p>
          </div>
        )}

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="h-10 px-5 bg-primary-500 text-white text-sm font-medium rounded-md hover:bg-primary-600 active:scale-98 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? 'Registrando...' : 'Confirmar Compra'}
          </button>
          
          {mensagem && (
            <span className={`text-sm font-medium ${mensagem.includes('sucesso') || mensagem.includes('excluida') ? 'text-green-600' : 'text-red-600'}`}>
              {mensagem}
            </span>
          )}
        </div>
      </form>
    </div>
  )
}
