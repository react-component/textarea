import { render } from '@testing-library/react';
import React from 'react';
import type { ResizableTextAreaRef, TextAreaProps } from '../src';
import { ResizableTextArea } from '../src';

const resizableTextAreaProps = () => (global as any).textAreaProps;

jest.mock('../src/ResizableTextArea', () => {
  const ReactReal: typeof React = jest.requireActual('react');
  const Resizable = jest.requireActual('../src/ResizableTextArea');
  const ResizableComponent = Resizable.default;
  return ReactReal.forwardRef<ResizableTextAreaRef, TextAreaProps>(
    (props, ref) => {
      (global as any).textAreaProps = props;
      return <ResizableComponent {...props} ref={ref} />;
    },
  );
});

it('measures a new placeholder and wrap mode without a value change', () => {
  const onInternalAutoSize = jest.fn();
  const area = (placeholder: string, wrap: string, value = '') => (
    <ResizableTextArea
      {...{ onInternalAutoSize }}
      autoSize
      readOnly
      placeholder={placeholder}
      wrap={wrap}
      value={value}
    />
  );
  const { rerender } = render(area('Short', 'soft'));
  onInternalAutoSize.mockClear();

  rerender(area('A much longer placeholder', 'soft'));
  expect(onInternalAutoSize).toHaveBeenCalledTimes(1);

  rerender(area('Short', 'soft', 'Some text'));
  onInternalAutoSize.mockClear();
  rerender(area('Hidden', 'soft', 'Some text'));
  expect(onInternalAutoSize).not.toHaveBeenCalled();

  rerender(area('Hidden', 'off', 'Some text'));
  expect(onInternalAutoSize).toHaveBeenCalledTimes(1);
});

it('should have no onPressEnter prop', () => {
  render(<ResizableTextArea defaultValue="test" />);
  expect(resizableTextAreaProps().onPressEnter).toBeUndefined();
});
