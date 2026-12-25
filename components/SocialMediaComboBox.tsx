import Image from "next/image";
import { useState, useEffect, useImperativeHandle, forwardRef } from "react";
import Select from "react-select";
declare const require: { context: (path: string, recursive: boolean, match: RegExp) => { keys: () => string[] } };
interface Option { label: string; value: string }
interface Props { onSelect: (option: Option | null) => void; autoFocus?: boolean; inputId?: string }
const SocialMediaComboBox = forwardRef<{ clearSelection: () => void }, Props>(({ onSelect, autoFocus = false, inputId = "social-service" }, ref) => {
  const [icons, setIcons] = useState<Option[]>([]);
  const [selected, setSelected] = useState<Option | null>(null);
  useEffect(() => {
    const context = require.context("/public/icons/social", false, /\.svg$/);
    setIcons(context.keys().map((file: string) => {
      const name = file.replace("./", "");
      return { label: name.replace(".svg", ""), value: `/icons/social/${name}` };
    }));
  }, []);
  useImperativeHandle(ref, () => ({ clearSelection: () => setSelected(null) }));
  return <Select<Option> inputId={inputId} instanceId={inputId} value={selected} options={icons} autoFocus={autoFocus}
    onChange={option => { setSelected(option); onSelect(option); }} getOptionLabel={option => option.label}
    formatOptionLabel={option => <div className="flex items-center gap-2"><Image src={option.value} alt="" width={20} height={20} /><span>{option.label}</span></div>}
    placeholder="Choose a service" isClearable styles={{ control: base => ({ ...base, minHeight: 48, borderRadius: 8 }), menu: base => ({ ...base, zIndex: 10 }) }} />;
});
SocialMediaComboBox.displayName = "SocialMediaComboBox";
export default SocialMediaComboBox;
