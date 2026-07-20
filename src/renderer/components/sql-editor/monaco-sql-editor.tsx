import Editor, { type OnMount } from "@monaco-editor/react";

type MonacoSqlEditorProps = {
  value: string;
  onChange: (value: string) => void;
  onRun: () => void;
  placeholder?: string;
};

export function MonacoSqlEditor({
  value,
  onChange,
  onRun,
  placeholder,
}: MonacoSqlEditorProps): JSX.Element {
  const handleMount: OnMount = (monacoEditor, monaco) => {
    monacoEditor.addAction({
      id: "run-sql-query",
      label: "Run SQL",
      keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter],
      run: () => {
        onRun();
      },
    });
  };

  return (
    <Editor
      height="100%"
      defaultLanguage="sql"
      theme="vs"
      value={value}
      onChange={(nextValue) => onChange(nextValue ?? "")}
      onMount={handleMount}
      options={{
        minimap: { enabled: false },
        fontSize: 13,
        lineNumbers: "on",
        scrollBeyondLastLine: false,
        wordWrap: "on",
        automaticLayout: true,
        placeholder,
      }}
    />
  );
}
