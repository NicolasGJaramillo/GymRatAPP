import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

export function DialogoDescartarEntreno({
  estaAbierto,
  alSeguirEditando,
  alDescartar,
}) {
  return (
    <Dialog
      open={estaAbierto}
      onOpenChange={(abiertoAhora) => {
        if (!abiertoAhora) {
          alSeguirEditando()
        }
      }}
    >
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>¿Descartar este entreno?</DialogTitle>
          <DialogDescription>
            Perderás los datos que registraste y el entreno no se guardará.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            className="h-10 rounded-full"
            onClick={alSeguirEditando}
          >
            Seguir editando
          </Button>
          <Button
            type="button"
            variant="destructive"
            className="h-10 rounded-full"
            onClick={alDescartar}
          >
            Descartar entreno
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
