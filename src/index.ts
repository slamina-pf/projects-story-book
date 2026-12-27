import './styles/tailwind.css';

export { Button } from './components/Button/Button';
export type { ButtonProps } from './components/Button/Button';

export { ThemeToggle } from './components/ThemeToggle/ThemeToggle';

export { ButtonClose } from './components/ButtonClose/ButtonClose';
export type { ButtonCloseProps } from './components/ButtonClose/ButtonClose';

export { Alert } from './components/Alert/Alert';
export type { AlertProps } from './components/Alert/Alert';

export { Badge } from './components/Badge/Badge';
export type { BadgeProps } from './components/Badge/Badge';

export { Breadcrumb } from './components/Breadcrumb/Breadcrumb';
export type { BreadcrumbProps, BreadcrumbItem } from './components/Breadcrumb/Breadcrumb';
export { Sidebar } from './components/Sidebar/Sidebar';
export type { SidebarProps, SidebarItem, SidebarBrand } from './components/Sidebar/Sidebar';

export { Menu } from './components/Menu/Menu';
export type { MenuProps, MenuEntry } from './components/Menu/Menu';

export { ButtonGroup, ButtonToolbar } from './components/ButtonGroup/ButtonGroup';
export type { ButtonGroupProps, ButtonToolbarProps } from './components/ButtonGroup/ButtonGroup';
export { ToggleButton } from './components/ButtonGroup/ToggleButton';
export type { ToggleButtonProps } from './components/ButtonGroup/ToggleButton';

export type { ThemeVariant, Appearance, ButtonSize } from './components/variantStyles';

export { Table } from './components/Table/Table';
export type { TableProps, TableVariant, TableBreakpoint } from './components/Table/Table';

export { Avatar } from './components/Avatar/Avatar';
export { initialsOf } from './components/Avatar/initials';
export type { AvatarProps, AvatarSize } from './components/Avatar/Avatar';
export { Image } from './components/Image/Image';
export type { ImageProps } from './components/Image/Image';

export { Figure } from './components/Figure/Figure';
export type { FigureProps } from './components/Figure/Figure';

export { Blockquote } from './components/Blockquote/Blockquote';
export type { BlockquoteProps } from './components/Blockquote/Blockquote';

// Forms
export { FormField, FormGroup } from './components/FormField/FormField';
export type { FormFieldProps, FormGroupProps } from './components/FormField/FormField';
export type { ControlSize, ControlVariant } from './components/FormField/controlStyles';

export { Input } from './components/Input/Input';
export type { InputProps } from './components/Input/Input';

export { Textarea } from './components/Textarea/Textarea';
export type { TextareaProps } from './components/Textarea/Textarea';

export { Select } from './components/Select/Select';
export type { SelectProps } from './components/Select/Select';

export { Checkbox } from './components/Checkbox/Checkbox';
export type { CheckboxProps } from './components/Checkbox/Checkbox';

export { Radio } from './components/Radio/Radio';
export type { RadioProps } from './components/Radio/Radio';

export { Switch } from './components/Switch/Switch';
export type { SwitchProps } from './components/Switch/Switch';

export { Range } from './components/Range/Range';
export type { RangeProps, RangeTick } from './components/Range/Range';

export { InputGroup } from './components/InputGroup/InputGroup';
export type { InputGroupProps } from './components/InputGroup/InputGroup';
export { InputGroupText } from './components/InputGroup/InputGroupText';
export type { InputGroupTextProps } from './components/InputGroup/InputGroupText';
export { InputGroupButton } from './components/InputGroup/InputGroupButton';
export type { InputGroupButtonProps } from './components/InputGroup/InputGroupButton';

export { FloatingLabel } from './components/FloatingLabel/FloatingLabel';
export type { FloatingLabelProps } from './components/FloatingLabel/FloatingLabel';

export { OtpInput } from './components/OtpInput/OtpInput';
export type { OtpInputProps } from './components/OtpInput/OtpInput';

export { PasswordStrength } from './components/PasswordStrength/PasswordStrength';
export type { PasswordStrengthProps } from './components/PasswordStrength/PasswordStrength';
export { scorePassword, passwordCriteria } from './components/PasswordStrength/scorePassword';
export type { PasswordScore, PasswordStrengthLevel } from './components/PasswordStrength/scorePassword';

// Templates: homelab (screens for the homelab-api; presentational, the app wires the API)
export { SignInPage } from './templates/homelab/SignInPage/SignInPage';
export type { SignInPageProps, SignInValues } from './templates/homelab/SignInPage/SignInPage';
export { ProfilePage } from './templates/homelab/ProfilePage/ProfilePage';
export type { ProfilePageProps } from './templates/homelab/ProfilePage/ProfilePage';
export type { ChangePasswordProps, ChangePasswordValues } from './templates/homelab/ProfilePage/ChangePasswordForm';
export { DevicesPage } from './templates/homelab/DevicesPage/DevicesPage';
export type { DevicesPageProps } from './templates/homelab/DevicesPage/DevicesPage';
export { AddMemberPage } from './templates/homelab/AddMemberPage/AddMemberPage';
export type { AddMemberPageProps, AddMemberValues } from './templates/homelab/AddMemberPage/AddMemberPage';
export { MemberDetailPage } from './templates/homelab/MemberDetailPage/MemberDetailPage';
export type { MemberDetailPageProps, MemberStatusActions, MemberSessionsActions } from './templates/homelab/MemberDetailPage/MemberDetailPage';
export type { ProfileFormActions } from './templates/homelab/shared/ProfileForm';
export type { AvatarActions } from './templates/homelab/shared/AvatarField';
export type { ResetPasswordActions } from './templates/homelab/shared/ResetPasswordForm';
export { ChangePasswordRequiredPage } from './templates/homelab/ChangePasswordRequiredPage/ChangePasswordRequiredPage';
export type { ChangePasswordRequiredPageProps } from './templates/homelab/ChangePasswordRequiredPage/ChangePasswordRequiredPage';
export { AuditLogPage } from './templates/homelab/AuditLogPage/AuditLogPage';
export type { AuditLogPageProps } from './templates/homelab/AuditLogPage/AuditLogPage';
export { MembersPage } from './templates/homelab/MembersPage/MembersPage';
export type { MembersPageProps } from './templates/homelab/MembersPage/MembersPage';
export { ShoppingListsPage } from './templates/homelab/ShoppingListsPage/ShoppingListsPage';
export type { ShoppingListsPageProps, CreateListActions } from './templates/homelab/ShoppingListsPage/ShoppingListsPage';
export { ShoppingListPage } from './templates/homelab/ShoppingListPage/ShoppingListPage';
export type { ShoppingListPageProps } from './templates/homelab/ShoppingListPage/ShoppingListPage';
export type { QuickAddActions } from './templates/homelab/ShoppingListPage/QuickAdd';
export type { ItemEditingActions } from './templates/homelab/ShoppingListPage/ItemForm';
export type { ListSettingsActions } from './templates/homelab/ShoppingListPage/ListSettings';
export { AppShell } from './templates/homelab/AppShell/AppShell';
export type { AppShellProps, AppShellPage, AppShellHrefs } from './templates/homelab/AppShell/AppShell';
export type {
  Role,
  User,
  Me,
  Permission,
  ProfileUpdate,
  MemberUpdate,
  ResetPasswordValues,
  AuditEvent,
  AuditEventType,
  AuditEventFilters,
  Session,
  Visibility,
  ItemCategory,
  ShoppingList,
  ShoppingListCreate,
  ShoppingListUpdate,
  ShoppingItem,
  ShoppingItemCreate,
  ShoppingItemUpdate,
  Page,
  ApiProblem,
  ApiFieldError
} from './templates/homelab/apiTypes';

export { ThemeProvider, useTheme } from './theme/ThemeProvider';
export type { Theme } from './theme/ThemeProvider';
export { themeScript, THEME_STORAGE_KEY } from './theme/themeScript';
