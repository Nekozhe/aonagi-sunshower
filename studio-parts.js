import {group,bake} from './kit.js'

// Keep selectable parts out of their parent batch. The ordinary build never imports this.
export const parts={}
export function piece(parent,id,make){
 const node=group(parent)
 node.name=id
 const result=make(node)
 bake(node)
 parts[id]=node
 return result
}
