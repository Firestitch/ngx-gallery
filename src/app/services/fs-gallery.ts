import { Location } from '@angular/common';
import { Injectable, Injector, inject } from '@angular/core';

import { Overlay } from '@angular/cdk/overlay';

import { take } from 'rxjs/operators';

import { FsGalleryPreviewRef, PersistanceController } from '../classes';
import { FsGalleryPreviewComponent } from '../components';
import { FsGalleryPreviewDetailsDirective } from '../directives';
import { FsGalleryConfig, FsGalleryItem } from '../interfaces';

import { FsGalleryService } from './gallery.service';


@Injectable({
  providedIn: 'root',
})
export class FsGallery {
  private _injector = inject(Injector);
  private _overlay = inject(Overlay);
  private _location = inject(Location);


  public openPreview(item: FsGalleryItem, options?: GalleryOptions): FsGalleryPreviewRef {
    return this.openPreviews([item], options);
  }

  public openPreviews(items: FsGalleryItem[], options?: GalleryOptions): FsGalleryPreviewRef {
    // PersistanceController takes its dependencies with inject(), so it is built by an injector:
    // a plain `new` from a click handler runs outside an injection context and throws NG0203.
    const persistanceController = Injector
      .create({ providers: [PersistanceController], parent: this._injector })
      .get(PersistanceController);

    const galleryService = new FsGalleryService(FsGalleryPreviewComponent, this._overlay, this._injector, this._location, persistanceController);
    galleryService.data = items;
    galleryService.previewDetails = options?.previewDetails;

    if (options?.config) {
      galleryService.config = options.config;
    }

    const previewRef = galleryService.openPreview(galleryService.data[0]);

    previewRef.onClose
      .pipe(
        take(1),
      )
      .subscribe();

    return previewRef;
  }
}


interface GalleryOptions {
  previewDetails?: FsGalleryPreviewDetailsDirective,
  config?: FsGalleryConfig
}
