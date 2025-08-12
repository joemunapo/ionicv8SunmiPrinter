<template>
    <ion-page>
        <ion-header translucent>
            <ion-toolbar>
                <ion-buttons slot="start">
                    <ion-back-button v-if="canGoBack" defaultHref="/items" />
                    <ion-menu-button v-else />
                </ion-buttons>
                <ion-title>Create Item</ion-title>
            </ion-toolbar>
        </ion-header>

        <ion-content class="ion-padding" fullscreen>
            <ion-list inset>
                <!-- Category + Name -->
                <ion-item>
                    <ion-input
                        label="Category ID"
                        label-placement="floating"
                        v-model="form.category_id"
                        required
                    />
                </ion-item>

                <ion-item class="ion-margin-top">
                    <ion-input
                        label="Item Name"
                        label-placement="floating"
                        v-model="form.name"
                        required
                    />
                </ion-item>

                <!-- SKU + UOM -->
                <ion-item class="ion-margin-top">
                    <ion-input
                        label="SKU (Stock Keeping Unit)"
                        label-placement="floating"
                        v-model="form.sku"
                        required
                    />
                </ion-item>

                <ion-item>
                    <ion-select
                        label="Unit of Measure"
                        label-placement="floating"
                        interface="popover"
                        v-model="form.uom"
                        :placeholder="'Select UoM'"
                    >
                        <ion-select-option value="each">each</ion-select-option>
                        <ion-select-option value="kg">kg</ion-select-option>
                        <ion-select-option value="g">g</ion-select-option>
                        <ion-select-option value="l">l</ion-select-option>
                        <ion-select-option value="ml">ml</ion-select-option>
                        <ion-select-option value="m">m</ion-select-option>
                        <ion-select-option value="cm">cm</ion-select-option>
                    </ion-select>
                </ion-item>

                <!-- Description -->
                <ion-item class="ion-margin-top">
                    <ion-textarea
                        label="Description"
                        label-placement="floating"
                        auto-grow
                        v-model="form.description"
                    />
                </ion-item>

                <!-- Price + Track stock -->
                <ion-item class="ion-margin-top">
                    <ion-input
                        type="number"
                        inputmode="decimal"
                        label="Selling Price"
                        label-placement="floating"
                        v-model.number="form.price"
                        required
                    />
                </ion-item>

                <ion-item>
                    <ion-toggle
                        justify="space-between"
                        v-model="form.track_stock"
                    >
                        Track Stock for this Item
                    </ion-toggle>
                </ion-item>
            </ion-list>

            <!-- Image -->
            <ion-card class="ion-margin-top">
                <ion-card-header
                    ><ion-card-title>Image</ion-card-title></ion-card-header
                >
                <ion-card-content>
                    <div class="img-row">
                        <div class="preview" v-if="preview">
                            <img :src="preview" alt="preview" />
                        </div>
                        <div class="no-preview" v-else>No image selected</div>
                    </div>

                    <input type="file" accept="image/*" @change="onFile" />
                    <ion-button
                        class="ion-margin-top"
                        fill="outline"
                        @click="takePhoto"
                    >
                        Use Camera
                    </ion-button>
                    <div class="hint">Max 2MB • JPG/PNG/etc.</div>
                </ion-card-content>
            </ion-card>

            <!-- Attributes -->
            <ion-card>
                <ion-card-header
                    ><ion-card-title
                        >Attributes</ion-card-title
                    ></ion-card-header
                >
                <ion-card-content>
                    <div v-for="(row, i) in attrs" :key="i" class="attr-row">
                        <ion-input
                            placeholder="Name (e.g., Color)"
                            v-model="row.k"
                        />
                        <ion-input
                            placeholder="Value (e.g., Blue)"
                            v-model="row.v"
                        />
                        <ion-button
                            color="danger"
                            fill="clear"
                            @click="removeAttr(i)"
                            >Delete</ion-button
                        >
                    </div>
                    <ion-button fill="outline" @click="addAttr"
                        >Add Attribute</ion-button
                    >
                </ion-card-content>
            </ion-card>

            <!-- Actions -->
            <div class="actions">
                <ion-button :disabled="creating" @click="submit(false)">
                    <ion-spinner
                        v-if="creating"
                        name="lines-small"
                        class="ion-margin-end"
                    />
                    Create
                </ion-button>
                <ion-button
                    fill="outline"
                    :disabled="creating"
                    @click="submit(true)"
                >
                    <ion-spinner
                        v-if="creating"
                        name="lines-small"
                        class="ion-margin-end"
                    />
                    Create & create another
                </ion-button>
                <ion-button
                    fill="clear"
                    color="medium"
                    :disabled="creating"
                    @click="router.back()"
                    >Cancel</ion-button
                >
            </div>

            <div class="fab-spacer" aria-hidden="true"></div>

            <ion-toast
                :is-open="!!toast"
                :message="toast || ''"
                duration="2200"
                color="success"
                @didDismiss="toast = ''"
            />
            <ion-toast
                :is-open="!!err"
                :message="err || ''"
                duration="2600"
                color="danger"
                @didDismiss="err = ''"
            />
        </ion-content>
    </ion-page>
</template>

<script setup lang="ts">
import {
    IonPage,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButtons,
    IonBackButton,
    IonMenuButton,
    IonList,
    IonItem,
    IonInput,
    IonTextarea,
    IonSelect,
    IonSelectOption,
    IonToggle,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonButton,
    IonToast,
    IonSpinner,
} from "@ionic/vue";
import { reactive, ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useIonRouter, onIonViewWillEnter } from "@ionic/vue";
import { Camera, CameraResultType, CameraSource } from "@capacitor/camera";
import { useItemMutations } from "@/components/useItemMutations";

defineOptions({ name: "ItemCreatePage" });

const router = useRouter();
const ionRouter = useIonRouter();
const canGoBack = ref(false);
const updateBack = () => (canGoBack.value = ionRouter.canGoBack());
onMounted(updateBack);
onIonViewWillEnter(updateBack);

const form = reactive({
    category_id: "",
    name: "",
    sku: "",
    uom: "each",
    description: "",
    price: null as number | null,
    track_stock: true,
    imageFile: null as File | null,
});

const attrs = ref<{ k: string; v: string }[]>([{ k: "", v: "" }]);
const preview = ref<string | null>(null);
const { creating, error, createItem } = useItemMutations();

const toast = ref("");
const err = ref("");

function addAttr() {
    attrs.value.push({ k: "", v: "" });
}
function removeAttr(i: number) {
    attrs.value.splice(i, 1);
}

function onFile(e: Event) {
    const f = (e.target as HTMLInputElement).files?.[0] || null;
    if (!f) return;
    if (f.size > 2 * 1024 * 1024) {
        err.value = "Image must be ≤ 2MB";
        return;
    }
    form.imageFile = f;
    preview.value = URL.createObjectURL(f);
}

async function takePhoto() {
    try {
        const shot = await Camera.getPhoto({
            source: CameraSource.Prompt,
            resultType: CameraResultType.DataUrl,
            quality: 70,
        });
        const file = await dataUrlToFile(shot.dataUrl!, "item.jpg");
        if (file.size > 2 * 1024 * 1024) {
            err.value = "Image must be ≤ 2MB";
            return;
        }
        form.imageFile = file;
        preview.value = shot.dataUrl!;
    } catch {
        /* cancelled */
    }
}

async function submit(createAnother: boolean) {
    if (
        !form.category_id ||
        !form.name ||
        !form.sku ||
        !form.uom ||
        form.price == null
    ) {
        err.value = "Please fill all required fields.";
        return;
    }

    const detailsObj: Record<string, string> = {};
    for (const r of attrs.value) {
        if (r.k && r.v) detailsObj[r.k] = r.v;
    }

    try {
        await createItem({
            category_id: form.category_id,
            name: form.name,
            sku: form.sku,
            uom: form.uom as any,
            description: form.description || undefined,
            price: Number(form.price),
            track_stock: !!form.track_stock,
            imageFile: form.imageFile || undefined,
            details: Object.keys(detailsObj).length ? detailsObj : undefined,
        });
        toast.value = "Item created";
        if (createAnother) {
            resetForm();
        } else {
            router.replace("/items");
        }
    } catch {
        err.value = error.value || "Failed to create item";
    }
}

function resetForm() {
    form.category_id = "";
    form.name = "";
    form.sku = "";
    form.uom = "each";
    form.description = "";
    form.price = null;
    form.track_stock = true;
    form.imageFile = null;
    preview.value = null;
    attrs.value = [{ k: "", v: "" }];
}

async function dataUrlToFile(dataUrl: string, filename: string) {
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    return new File([blob], filename, { type: blob.type });
}
</script>

<style scoped>
.img-row {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 10px;
}
.preview {
    width: 88px;
    height: 88px;
    border-radius: 12px;
    overflow: hidden;
    background: #1f1f1f;
}
.preview img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
}
.no-preview {
    opacity: 0.7;
}
.attr-row {
    display: grid;
    grid-template-columns: 1fr 1fr auto;
    gap: 8px;
    margin-bottom: 8px;
}
.actions {
    display: flex;
    gap: 10px;
    align-items: center;
    margin-top: 16px;
}
.fab-spacer {
    height: calc(24px + env(safe-area-inset-bottom));
}
.hint {
    opacity: 0.7;
    font-size: 0.85rem;
    margin-top: 6px;
}
</style>
