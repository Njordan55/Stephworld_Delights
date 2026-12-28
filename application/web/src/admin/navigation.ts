import {Building2, CircleUserRound, Images, LayoutDashboard, Package, GalleryHorizontal, Tags} from 'lucide-react';

export const sections = [
  {slug:'', label:'dashboard', icon:LayoutDashboard, planned:false},
  {slug:'media', label:'media', icon:Images, planned:false},
  {slug:'categories', label:'categories', icon:Tags, planned:true},
  {slug:'products', label:'products', icon:Package, planned:true},
  {slug:'gallery', label:'gallery', icon:GalleryHorizontal, planned:true},
  {slug:'business-settings', label:'business', icon:Building2, planned:true},
  {slug:'account', label:'account', icon:CircleUserRound, planned:false}
] as const;

export function adminPath(slug:string) {
  return slug ? '/admin/' + slug : '/admin';
}
