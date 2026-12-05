import { formatMoney } from '../../../utils/format';
import '../../../styles/components/invoice.css';

interface Props {
  labor: number;
  materials: number;
  total: number;
}

// Mano de obra + materiales = total (factura guardada y formulario de cierre)
export default function InvoiceSummary({ labor, materials, total }: Props) {
  return (
    <dl className="invoice-summary">
      <div>
        <dt>Mano de obra</dt>
        <dd>{formatMoney(labor)}</dd>
      </div>
      <div>
        <dt>Materiales</dt>
        <dd>{formatMoney(materials)}</dd>
      </div>
      <div className="is-total">
        <dt>Total</dt>
        <dd>{formatMoney(total)}</dd>
      </div>
    </dl>
  );
}
