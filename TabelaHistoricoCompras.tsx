import { Compra } from '../types'

interface TabelaHistoricoComprasProps {
  compras: Compra[]
  dataInicio: string
  setDataInicio: (data: string) => void
  dataFim: string
  setDataFim: (data: string) => void
  onDeletar: (id: number) => void
  formatarMoeda: (valor: number) => string
  formatarData: (data: string) => string
}

export function TabelaHistoricoCompras({
  compras,
  dataInicio,
  setDataInicio,
  dataFim,
  setDataFim,
  onDeletar,
  formatarMoeda,
  formatarData
}: TabelaHistoricoComprasProps) {
  return (
    <div className="bg-white border border-neutral-200 rounded-lg shadow-sm overflow-hidden">
      <div className="p-6 border-b border-neutral-200">
        <h2 className="text-xl font-semibold text-neutral-900 mb-4">Historico de Compras</h2>
        
        {/* Filtros */}
        <div className="flex flex-wrap gap-3">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-neutral-900 mb-2">Data Inicio</label>
            <input
              type="date"
              value={dataInicio}
              onChange={(e) => setDataInicio(e.target.value)}
              className="w-full h-10 px-4 bg-neutral-100 border border-neutral-200 rounded-md text-base text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-neutral-900 mb-2">Data Fim</label>
            <input
              type="date"
              value={dataFim}
              onChange={(e) => setDataFim(e.target.value)}
              className="w-full h-10 px-4 bg-neutral-100 border border-neutral-200 rounded-md text-base text-neutral-900 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          
          <div className="flex items-end">
            <button
              onClick={() => {
                setDataInicio('')
                setDataFim('')
              }}
              className="h-10 px-5 bg-neutral-100 text-neutral-900 text-sm font-medium rounded-md hover:bg-neutral-200 active:scale-98 transition-all duration-150"
            >
              Limpar Filtros
            </button>
          </div>
        </div>
      </div>

      {/* Tabela */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-neutral-100">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-neutral-600 uppercase tracking-wider">Data</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-neutral-600 uppercase tracking-wider">Item</th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-neutral-600 uppercase tracking-wider">Valor Total</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-neutral-600 uppercase tracking-wider">Fornecedor</th>
              <th className="px-6 py-3 text-center text-xs font-semibold text-neutral-600 uppercase tracking-wider">Acoes</th>
            </tr>
          </thead>
          <tbody className="bg-white">
            {compras.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-neutral-600">
                  Nenhuma compra encontrada
                </td>
              </tr>
            ) : (
              compras.map((compra, index) => (
                <tr 
                  key={compra.id} 
                  className={`hover:bg-neutral-50 transition-colors duration-150 ${index !== compras.length - 1 ? 'border-b border-neutral-200' : ''}`}
                >
                  <td className="px-6 py-4 text-sm text-neutral-900">{formatarData(compra.data_compra)}</td>
                  <td className="px-6 py-4 text-sm text-neutral-900">{compra.nome_item}</td>
                  <td className="px-6 py-4 text-sm font-semibold text-neutral-900 text-right">{formatarMoeda(compra.valor_total)}</td>
                  <td className="px-6 py-4 text-sm text-neutral-900">{compra.nome_fornecedor}</td>
                  <td className="px-6 py-4 text-center">
                    <button
                      onClick={() => onDeletar(compra.id)}
                      className="inline-flex items-center justify-center w-8 h-8 text-red-600 hover:bg-red-50 rounded-md transition-colors duration-150"
                      title="Excluir compra"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
