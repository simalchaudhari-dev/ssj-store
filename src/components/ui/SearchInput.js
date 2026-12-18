import { LuSearch } from "react-icons/lu";
import Input from "./Input";

/** Search box with icon. className sets the WIDTH of the wrapper (e.g. "w-72"). */
export default function SearchInput({ className = "w-64", ...props }) {
  return (
    <div className={`max-w-full ${className}`}>
      <Input type="search" icon={LuSearch} size="sm" {...props} />
    </div>
  );
}
