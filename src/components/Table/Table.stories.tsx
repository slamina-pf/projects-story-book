import type { Meta, StoryObj } from '@storybook/react-vite';
import { Table } from './Table';

const head = (
  <thead>
    <tr>
      <th scope="col">#</th>
      <th scope="col">Product</th>
      <th scope="col">Category</th>
      <th scope="col">Price</th>
    </tr>
  </thead>
);

const body = (
  <tbody>
    <tr>
      <th scope="row">1</th>
      <td>Notebook</td>
      <td>Stationery</td>
      <td>$4.50</td>
    </tr>
    <tr>
      <th scope="row">2</th>
      <td>Desk lamp</td>
      <td>Lighting</td>
      <td>$32.00</td>
    </tr>
    <tr>
      <th scope="row">3</th>
      <td>Coffee mug</td>
      <td>Kitchen</td>
      <td>$9.90</td>
    </tr>
  </tbody>
);

const meta = {
  title: 'Components/Table',
  component: Table,
  tags: ['autodocs'],
  args: {
    children: (
      <>
        {head}
        {body}
      </>
    )
  },
  argTypes: { children: { control: false } }
} satisfies Meta<typeof Table>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Primary: Story = { args: { variant: 'primary' } };
export const Secondary: Story = { args: { variant: 'secondary' } };
export const Success: Story = { args: { variant: 'success' } };
export const Danger: Story = { args: { variant: 'danger' } };
export const Warning: Story = { args: { variant: 'warning' } };
export const Info: Story = { args: { variant: 'info' } };

/** Theme colors on single rows and cells with `data-variant`. */
export const RowAndCellVariants: Story = {
  args: {
    children: (
      <>
        {head}
        <tbody>
          <tr data-variant="success">
            <th scope="row">1</th>
            <td>Notebook</td>
            <td>Stationery</td>
            <td>$4.50</td>
          </tr>
          <tr>
            <th scope="row">2</th>
            <td>Desk lamp</td>
            <td data-variant="warning">Low stock</td>
            <td>$32.00</td>
          </tr>
          <tr data-variant="danger">
            <th scope="row">3</th>
            <td>Coffee mug</td>
            <td>Discontinued</td>
            <td>$9.90</td>
          </tr>
        </tbody>
      </>
    )
  }
};

export const Striped: Story = { args: { striped: true } };
export const StripedColumns: Story = { args: { stripedColumns: true } };
export const Hover: Story = { args: { hover: true, striped: true } };

/** Highlight rows or cells with `data-active`. */
export const Active: Story = {
  args: {
    children: (
      <>
        {head}
        <tbody>
          <tr data-active="">
            <th scope="row">1</th>
            <td>Notebook</td>
            <td>Stationery</td>
            <td>$4.50</td>
          </tr>
          <tr>
            <th scope="row">2</th>
            <td>Desk lamp</td>
            <td data-active="">Lighting</td>
            <td>$32.00</td>
          </tr>
        </tbody>
      </>
    )
  }
};

export const Bordered: Story = { args: { bordered: true } };
export const Borderless: Story = { args: { borderless: true } };
export const Small: Story = { args: { size: 'small' } };
export const AlignMiddle: Story = { args: { align: 'middle' } };

/** A thicker separator between groups with `data-divider` on a `<tbody>`. */
export const GroupDivider: Story = {
  args: {
    children: (
      <>
        {head}
        <tbody data-divider="">
          <tr>
            <th scope="row">1</th>
            <td>Notebook</td>
            <td>Stationery</td>
            <td>$4.50</td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={3}>Total</td>
            <td>$4.50</td>
          </tr>
        </tfoot>
      </>
    )
  }
};

export const CaptionBottom: Story = { args: { caption: 'Products in stock' } };
export const CaptionTop: Story = { args: { caption: 'Products in stock', captionPosition: 'top' } };

export const Card: Story = { args: { card: true, striped: true } };

export const Responsive: Story = {
  args: {
    responsive: true,
    children: (
      <>
        <thead>
          <tr>
            <th scope="col">#</th>
            {Array.from({ length: 12 }, (_, i) => (
              <th key={i} scope="col">
                Heading
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">1</th>
            {Array.from({ length: 12 }, (_, i) => (
              <td key={i}>Cell</td>
            ))}
          </tr>
        </tbody>
      </>
    )
  }
};

/** Below a container width the rows stack; each cell's `data-cell` becomes its label. */
export const Stacked: Story = {
  args: {
    stacked: 'md',
    children: (
      <>
        <thead>
          <tr>
            <th scope="col">Product</th>
            <th scope="col">Category</th>
            <th scope="col">Price</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td data-cell="Product">Notebook</td>
            <td data-cell="Category">Stationery</td>
            <td data-cell="Price">$4.50</td>
          </tr>
          <tr>
            <td data-cell="Product">Desk lamp</td>
            <td data-cell="Category">Lighting</td>
            <td data-cell="Price">$32.00</td>
          </tr>
        </tbody>
      </>
    )
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 480 }}>
        <Story />
      </div>
    )
  ]
};
